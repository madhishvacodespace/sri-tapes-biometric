"""DRF views and endpoints for AttendX."""
import csv
from io import BytesIO

from django.conf import settings
from django.db.models import Count
from django.http import HttpResponse
from django.utils import timezone
from openpyxl import Workbook
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .adapters import get_adapter_for_device
from .models import (
    AttendanceRecord,
    AuditLog,
    BiometricDevice,
    DailyAttendanceSummary,
    Department,
    DeviceSyncLog,
    Employee,
    Holiday,
    LeaveRequest,
    Notification,
    Shift,
)
from .permissions import HasValidSyncAgentToken, IsAdminOrStaff
from .serializers import (
    AttendanceCorrectionSerializer,
    AttendanceRecordSerializer,
    AuditLogSerializer,
    BiometricDeviceSerializer,
    DailyAttendanceSummarySerializer,
    DepartmentSerializer,
    DeviceSyncLogSerializer,
    EmployeeSerializer,
    HolidaySerializer,
    LeaveRequestSerializer,
    NotificationSerializer,
    ShiftSerializer,
    SyncBatchUploadSerializer,
)
from .services import ingest_sync_batch, write_audit_log


def _csv_safe(value: object) -> str:
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


class AuditedModelViewSet(viewsets.ModelViewSet):
    entity_type = "Record"

    def perform_create(self, serializer):
        instance = serializer.save()
        write_audit_log(
            entity_type=self.entity_type,
            entity_id=str(instance.pk),
            action="CREATE",
            summary=f"Created {self.entity_type}: {instance}",
            actor=self.request.user,
        )

    def perform_update(self, serializer):
        instance = serializer.save()
        write_audit_log(
            entity_type=self.entity_type,
            entity_id=str(instance.pk),
            action="UPDATE",
            summary=f"Updated {self.entity_type}: {instance}",
            actor=self.request.user,
        )

    def perform_destroy(self, instance):
        label = str(instance)
        pk = str(instance.pk)
        instance.delete()
        write_audit_log(
            entity_type=self.entity_type,
            entity_id=pk,
            action="DELETE",
            summary=f"Deleted {self.entity_type}: {label}",
            actor=self.request.user,
        )


class DepartmentViewSet(AuditedModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    entity_type = "Department"
    search_fields = ["name", "code", "manager_name"]


class ShiftViewSet(AuditedModelViewSet):
    queryset = Shift.objects.all()
    serializer_class = ShiftSerializer
    entity_type = "Shift"
    search_fields = ["name"]

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated, IsAdminOrStaff])
    def assign_employees(self, request, pk=None):
        shift = self.get_object()
        employee_ids = request.data.get("employee_ids", [])
        if not isinstance(employee_ids, list):
            return Response(
                {"detail": "employee_ids must be a list."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        updated = Employee.objects.filter(id__in=employee_ids).update(shift=shift)
        write_audit_log(
            entity_type="Shift",
            entity_id=str(shift.pk),
            action="ASSIGN_EMPLOYEES",
            summary=f"Assigned {updated} employee(s) to shift {shift.name}.",
            actor=request.user,
        )
        return Response({"assigned_count": updated, "shift_id": shift.pk})


class EmployeeViewSet(AuditedModelViewSet):
    queryset = Employee.objects.select_related("department", "shift").all()
    serializer_class = EmployeeSerializer
    entity_type = "Employee"
    filterset_fields = ["department", "shift", "employment_status"]
    search_fields = ["employee_id", "full_name", "email", "biometric_employee_id"]
    ordering_fields = ["employee_id", "full_name", "joining_date"]


class BiometricDeviceViewSet(AuditedModelViewSet):
    queryset = BiometricDevice.objects.all()
    serializer_class = BiometricDeviceSerializer
    entity_type = "Device"
    permission_classes = [IsAuthenticated, IsAdminOrStaff]

    @action(detail=True, methods=["post"])
    def test_connection(self, request, pk=None):
        device = self.get_object()
        adapter = get_adapter_for_device(device)
        try:
            ok, message = adapter.test_connection()
            device.status = (
                BiometricDevice.ConnectionStatus.CONNECTED
                if ok
                else BiometricDevice.ConnectionStatus.ERROR
            )
            device.last_error = "" if ok else message
            device.save(update_fields=["status", "last_error", "updated_at"])
            return Response(
                {
                    "ok": ok,
                    "adapter": adapter.adapter_name,
                    "is_demo_mode": device.adapter_type == BiometricDevice.AdapterType.MOCK,
                    "message": message,
                }
            )
        except NotImplementedError as exc:
            device.status = BiometricDevice.ConnectionStatus.ERROR
            device.last_error = str(exc)
            device.save(update_fields=["status", "last_error", "updated_at"])
            return Response(
                {
                    "ok": False,
                    "adapter": adapter.adapter_name,
                    "is_demo_mode": False,
                    "message": str(exc),
                },
                status=status.HTTP_501_NOT_IMPLEMENTED,
            )

    @action(detail=True, methods=["post"])
    def trigger_sync(self, request, pk=None):
        device = self.get_object()
        adapter = get_adapter_for_device(device)
        try:
            events = adapter.fetch_attendance_events(since=device.last_synced_at)
        except NotImplementedError as exc:
            DeviceSyncLog.objects.create(
                device=device,
                completed_at=timezone.now(),
                adapter_used=adapter.adapter_name,
                is_demo_data=False,
                status=DeviceSyncLog.Status.CONNECTION_ERROR,
                error_detail=str(exc),
            )
            return Response({"detail": str(exc)}, status=status.HTTP_501_NOT_IMPLEMENTED)

        payload = [
            {
                "event_key": e.event_key,
                "biometric_employee_id": e.biometric_employee_id,
                "punched_at": e.punched_at,
                "device_timezone": settings.TIME_ZONE,
                "is_demo_data": e.is_demo_data,
            }
            for e in events
        ]
        log = ingest_sync_batch(
            device=device,
            events=payload,
            adapter_used=adapter.adapter_name,
            is_demo_data=(device.adapter_type == BiometricDevice.AdapterType.MOCK),
        )
        return Response(DeviceSyncLogSerializer(log).data)


class AttendanceRecordViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AttendanceRecord.objects.select_related("device", "employee").all()
    serializer_class = AttendanceRecordSerializer
    filterset_fields = ["device", "employee", "punch_direction", "is_demo_data"]
    search_fields = ["biometric_employee_id", "event_key", "employee__full_name"]


class DailyAttendanceSummaryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DailyAttendanceSummary.objects.select_related(
        "employee", "employee__department", "shift"
    ).all()
    serializer_class = DailyAttendanceSummarySerializer
    filterset_fields = ["attendance_date", "status", "employee", "shift", "is_overnight_shift"]
    search_fields = ["employee__employee_id", "employee__full_name"]

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated, IsAdminOrStaff])
    def correct(self, request, pk=None):
        summary = self.get_object()
        serializer = AttendanceCorrectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        summary.status = data["status"]
        if "first_in" in data:
            summary.first_in = data["first_in"]
        if "last_out" in data:
            summary.last_out = data["last_out"]
        summary.corrected = True
        summary.correction_note = data["reason"]
        summary.save()

        write_audit_log(
            entity_type="Attendance",
            entity_id=str(summary.pk),
            action="MANUAL_CORRECTION",
            summary=(
                f"Corrected {summary.employee.employee_id} on {summary.attendance_date} "
                f"to {summary.status}. Reason: {data['reason']}"
            ),
            actor=request.user,
        )
        return Response(DailyAttendanceSummarySerializer(summary).data)


class LeaveRequestViewSet(AuditedModelViewSet):
    queryset = LeaveRequest.objects.select_related("employee").all()
    serializer_class = LeaveRequestSerializer
    entity_type = "Leave"
    filterset_fields = ["status", "leave_type", "employee"]

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated, IsAdminOrStaff])
    def approve(self, request, pk=None):
        leave = self.get_object()
        leave.status = LeaveRequest.Status.APPROVED
        leave.reviewed_by = request.user
        leave.reviewed_at = timezone.now()
        leave.save(update_fields=["status", "reviewed_by", "reviewed_at"])
        write_audit_log(
            entity_type="Leave",
            entity_id=str(leave.pk),
            action="APPROVE",
            summary=f"Approved {leave.leave_type} leave for {leave.employee.employee_id}.",
            actor=request.user,
        )
        return Response(LeaveRequestSerializer(leave).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated, IsAdminOrStaff])
    def reject(self, request, pk=None):
        leave = self.get_object()
        leave.status = LeaveRequest.Status.REJECTED
        leave.reviewed_by = request.user
        leave.reviewed_at = timezone.now()
        leave.save(update_fields=["status", "reviewed_by", "reviewed_at"])
        write_audit_log(
            entity_type="Leave",
            entity_id=str(leave.pk),
            action="REJECT",
            summary=f"Rejected {leave.leave_type} leave for {leave.employee.employee_id}.",
            actor=request.user,
        )
        return Response(LeaveRequestSerializer(leave).data)


class HolidayViewSet(AuditedModelViewSet):
    queryset = Holiday.objects.all()
    serializer_class = HolidaySerializer
    entity_type = "Holiday"


class DeviceSyncLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DeviceSyncLog.objects.select_related("device").all()
    serializer_class = DeviceSyncLogSerializer
    filterset_fields = ["device", "status", "is_demo_data"]


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    filterset_fields = ["is_read", "severity", "category"]

    @action(detail=False, methods=["post"])
    def mark_all_read(self, request):
        updated = Notification.objects.filter(is_read=False).update(is_read=True)
        return Response({"marked_read": updated})


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdminOrStaff]
    filterset_fields = ["entity_type", "action"]
    search_fields = ["actor_label", "summary", "entity_id"]


class SyncAgentIngestView(APIView):
    """Secure HTTPS ingestion endpoint called exclusively by the Windows Sync Agent."""

    permission_classes = [HasValidSyncAgentToken]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "sync_agent"

    def post(self, request):
        serializer = SyncBatchUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        device = BiometricDevice.objects.filter(device_id=data["device_id"]).first()
        if not device:
            return Response(
                {"detail": f"Unknown device_id: {data['device_id']}"},
                status=status.HTTP_404_NOT_FOUND,
            )

        sync_log = ingest_sync_batch(
            device=device,
            events=data["events"],
            adapter_used=data["adapter_used"],
            is_demo_data=data["is_demo_data"],
        )
        return Response(DeviceSyncLogSerializer(sync_log).data, status=status.HTTP_201_CREATED)


class DashboardSummaryView(APIView):
    """Aggregated KPIs and device health for the AttendX dashboard."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.localdate()
        total_employees = Employee.objects.filter(
            employment_status=Employee.EmploymentStatus.ACTIVE
        ).count()
        today_summaries = DailyAttendanceSummary.objects.filter(attendance_date=today)
        counts = dict(
            today_summaries.values("status").annotate(total=Count("id")).values_list("status", "total")
        )
        in_records = AttendanceRecord.objects.filter(
            punched_at__date=today, punch_direction=AttendanceRecord.PunchDirection.IN
        ).count()
        out_records = AttendanceRecord.objects.filter(
            punched_at__date=today, punch_direction=AttendanceRecord.PunchDirection.OUT
        ).count()
        currently_inside = max(0, in_records - out_records)

        return Response(
            {
                "date": today.isoformat(),
                "timezone": settings.TIME_ZONE,
                "demo_mode": settings.BIOMETRIC_DEMO_MODE,
                "kpis": {
                    "total_employees": total_employees,
                    "present_today": counts.get("PRESENT", 0) + counts.get("LATE", 0),
                    "absent_today": counts.get("ABSENT", 0),
                    "on_leave": counts.get("ON_LEAVE", 0),
                    "late_arrivals": counts.get("LATE", 0),
                    "currently_inside": currently_inside,
                    "in_records": in_records,
                    "out_records": out_records,
                },
                "devices": BiometricDeviceSerializer(BiometricDevice.objects.all(), many=True).data,
            }
        )


class AttendanceExportView(APIView):
    """Export daily attendance summaries as CSV, Excel (.xlsx), or PDF."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        fmt = request.query_params.get("format", "csv").lower()
        qs = DailyAttendanceSummary.objects.select_related("employee", "employee__department", "shift")
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        dept_id = request.query_params.get("department")

        if start_date:
            qs = qs.filter(attendance_date__gte=start_date)
        if end_date:
            qs = qs.filter(attendance_date__lte=end_date)
        if dept_id:
            qs = qs.filter(employee__department_id=dept_id)

        headers = [
            "Date",
            "Employee ID",
            "Full Name",
            "Department",
            "Shift",
            "Status",
            "Worked (min)",
            "Late (min)",
            "Overtime (min)",
        ]
        rows = [
            [
                s.attendance_date.isoformat(),
                s.employee.employee_id,
                s.employee.full_name,
                s.employee.department.name,
                s.shift.name,
                s.status,
                s.worked_minutes,
                s.late_minutes,
                s.overtime_minutes,
            ]
            for s in qs[:5000]
        ]

        if fmt == "xlsx":
            wb = Workbook()
            ws = wb.active
            ws.title = "Attendance"
            ws.append(headers)
            for row in rows:
                ws.append([_csv_safe(c) for c in row])
            buf = BytesIO()
            wb.save(buf)
            response = HttpResponse(
                buf.getvalue(),
                content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
            response["Content-Disposition"] = 'attachment; filename="attendx_report.xlsx"'
            return response

        if fmt == "pdf":
            buf = BytesIO()
            pdf = canvas.Canvas(buf, pagesize=letter)
            pdf.setFont("Helvetica-Bold", 14)
            pdf.drawString(40, 750, "AttendX — Attendance Summary Report")
            pdf.setFont("Helvetica", 9)
            y = 720
            for row in rows[:45]:
                pdf.drawString(40, y, " | ".join(str(c) for c in row[:6]))
                y -= 14
                if y < 50:
                    pdf.showPage()
                    y = 750
            pdf.save()
            response = HttpResponse(buf.getvalue(), content_type="application/pdf")
            response["Content-Disposition"] = 'attachment; filename="attendx_report.pdf"'
            return response

        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="attendx_report.csv"'
        writer = csv.writer(response)
        writer.writerow(headers)
        for row in rows:
            writer.writerow([_csv_safe(c) for c in row])
        return response
