"""Domain services for duplicate-safe ingestion, overnight shift math, and auditing."""
from datetime import date, datetime, timedelta
from typing import Iterable, Tuple

from django.db import IntegrityError, transaction
from django.utils import timezone

from .models import (
    AttendanceRecord,
    AuditLog,
    BiometricDevice,
    DailyAttendanceSummary,
    DeviceSyncLog,
    Employee,
    Holiday,
    LeaveRequest,
)


def write_audit_log(
    *,
    entity_type: str,
    action: str,
    summary: str,
    actor=None,
    actor_label: str = "system",
    entity_id: str = "",
    metadata: dict | None = None,
) -> AuditLog:
    label = actor.username if actor and getattr(actor, "username", None) else actor_label
    return AuditLog.objects.create(
        actor=actor if actor and getattr(actor, "is_authenticated", False) else None,
        actor_label=label,
        entity_type=entity_type,
        entity_id=str(entity_id),
        action=action,
        summary=summary,
        metadata=metadata or {},
    )


def _shift_window_utc(employee: Employee, att_date: date) -> Tuple[datetime, datetime]:
    tz = timezone.get_current_timezone()
    shift = employee.shift
    start_dt = timezone.make_aware(datetime.combine(att_date, shift.start_time), tz)
    end_date = att_date + timedelta(days=1) if shift.is_overnight else att_date
    end_dt = timezone.make_aware(datetime.combine(end_date, shift.end_time), tz)
    return start_dt, end_dt


def recompute_daily_summary(employee: Employee, att_date: date) -> DailyAttendanceSummary:
    """Recompute shift-aware daily attendance summary including overnight shifts and overtime."""
    shift = employee.shift
    shift_start, shift_end = _shift_window_utc(employee, att_date)
    window_start = shift_start - timedelta(hours=3)
    window_end = shift_end + timedelta(hours=6)

    records = AttendanceRecord.objects.filter(
        employee=employee,
        punched_at__gte=window_start,
        punched_at__lte=window_end,
    ).order_by("punched_at")

    first_in = records.filter(punch_direction=AttendanceRecord.PunchDirection.IN).first()
    last_out = records.filter(punch_direction=AttendanceRecord.PunchDirection.OUT).last()

    is_holiday = Holiday.objects.filter(date=att_date).exists()
    on_leave = LeaveRequest.objects.filter(
        employee=employee,
        status=LeaveRequest.Status.APPROVED,
        start_date__lte=att_date,
        end_date__gte=att_date,
    ).exists()

    worked_minutes = 0
    late_minutes = 0
    overtime_minutes = 0

    if first_in:
        grace_limit = shift_start + timedelta(minutes=shift.grace_period_minutes)
        if first_in.punched_at > grace_limit:
            late_minutes = int((first_in.punched_at - shift_start).total_seconds() // 60)

    if first_in and last_out and last_out.punched_at >= first_in.punched_at:
        worked_minutes = int((last_out.punched_at - first_in.punched_at).total_seconds() // 60)
        scheduled_minutes = int((shift_end - shift_start).total_seconds() // 60)
        if worked_minutes > scheduled_minutes:
            overtime_minutes = worked_minutes - scheduled_minutes

    if is_holiday and not first_in:
        status = DailyAttendanceSummary.Status.HOLIDAY
    elif on_leave and not first_in:
        status = DailyAttendanceSummary.Status.ON_LEAVE
    elif not first_in:
        status = DailyAttendanceSummary.Status.ABSENT
    elif not last_out:
        status = DailyAttendanceSummary.Status.MISSING_OUT
    elif worked_minutes < shift.half_day_threshold_minutes:
        status = DailyAttendanceSummary.Status.HALF_DAY
    elif late_minutes > 0:
        status = DailyAttendanceSummary.Status.LATE
    else:
        status = DailyAttendanceSummary.Status.PRESENT

    summary, _ = DailyAttendanceSummary.objects.update_or_create(
        employee=employee,
        attendance_date=att_date,
        defaults={
            "shift": shift,
            "first_in": first_in.punched_at if first_in else None,
            "last_out": last_out.punched_at if last_out else None,
            "worked_minutes": worked_minutes,
            "late_minutes": late_minutes,
            "overtime_minutes": overtime_minutes,
            "is_overnight_shift": shift.is_overnight,
            "status": status,
        },
    )
    return summary


@transaction.atomic
def ingest_sync_batch(
    *,
    device: BiometricDevice,
    events: Iterable[dict],
    adapter_used: str,
    is_demo_data: bool,
) -> DeviceSyncLog:
    """Ingest a batch of punches from the Sync Agent with strict duplicate suppression."""
    received = 0
    inserted = 0
    duplicates = 0
    affected_pairs: set[tuple[int, date]] = set()

    for evt in events:
        received += 1
        bio_id = evt["biometric_employee_id"]
        punched_at = evt["punched_at"]
        event_key = evt["event_key"]
        # Enforce authoritative device purpose: BIO001=IN, BIO002=OUT
        direction = device.purpose
        employee = Employee.objects.filter(biometric_employee_id=bio_id).first()

        try:
            with transaction.atomic():
                AttendanceRecord.objects.create(
                    event_key=event_key,
                    device=device,
                    employee=employee,
                    biometric_employee_id=bio_id,
                    punch_direction=direction,
                    punched_at=punched_at,
                    device_timezone=evt.get("device_timezone", "Asia/Kolkata"),
                    is_demo_data=bool(is_demo_data or evt.get("is_demo_data", False)),
                )
            inserted += 1
            if employee:
                local_dt = timezone.localtime(punched_at)
                affected_pairs.add((employee.pk, local_dt.date()))
                if employee.shift.is_overnight and local_dt.hour < 12:
                    affected_pairs.add((employee.pk, local_dt.date() - timedelta(days=1)))
        except IntegrityError:
            duplicates += 1

    for emp_id, att_date in affected_pairs:
        emp = Employee.objects.select_related("shift").get(pk=emp_id)
        recompute_daily_summary(emp, att_date)

    device.last_synced_at = timezone.now()
    device.status = BiometricDevice.ConnectionStatus.CONNECTED
    device.last_error = ""
    device.save(update_fields=["last_synced_at", "status", "last_error", "updated_at"])

    sync_log = DeviceSyncLog.objects.create(
        device=device,
        completed_at=timezone.now(),
        records_received=received,
        records_inserted=inserted,
        duplicates_skipped=duplicates,
        adapter_used=adapter_used,
        is_demo_data=is_demo_data,
        status=DeviceSyncLog.Status.SUCCESS,
    )

    write_audit_log(
        entity_type="Device",
        entity_id=device.device_id,
        action="SYNC_INGEST" if not is_demo_data else "DEMO_SYNC_INGEST",
        summary=(
            f"Ingested {inserted} new ({duplicates} duplicate skipped) from "
            f"{device.device_id} ({device.purpose}) via {adapter_used}."
        ),
        actor_label="windows-sync-agent",
        metadata={"sync_log_id": sync_log.pk, "is_demo_data": is_demo_data},
    )
    return sync_log
