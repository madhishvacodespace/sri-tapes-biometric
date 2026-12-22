"""DRF serializers for AttendX — excludes secrets and biometric templates."""
from rest_framework import serializers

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


class DepartmentSerializer(serializers.ModelSerializer):
    employee_count = serializers.IntegerField(source="employees.count", read_only=True)

    class Meta:
        model = Department
        fields = [
            "id",
            "code",
            "name",
            "manager_name",
            "description",
            "is_active",
            "employee_count",
            "created_at",
            "updated_at",
        ]


class ShiftSerializer(serializers.ModelSerializer):
    employee_count = serializers.IntegerField(source="employees.count", read_only=True)

    class Meta:
        model = Shift
        fields = [
            "id",
            "name",
            "start_time",
            "end_time",
            "grace_period_minutes",
            "half_day_threshold_minutes",
            "is_overnight",
            "description",
            "employee_count",
            "created_at",
            "updated_at",
        ]


class EmployeeSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)
    shift_name = serializers.CharField(source="shift.name", read_only=True)

    class Meta:
        model = Employee
        fields = [
            "id",
            "employee_id",
            "full_name",
            "email",
            "phone_number",
            "department",
            "department_name",
            "designation",
            "joining_date",
            "shift",
            "shift_name",
            "biometric_employee_id",
            "employment_status",
            "created_at",
            "updated_at",
        ]


class BiometricDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = BiometricDevice
        fields = [
            "id",
            "device_id",
            "name",
            "location",
            "purpose",
            "ip_address",
            "port",
            "connection_type",
            "adapter_type",
            "protocol_verified",
            "is_enabled",
            "status",
            "device_model",
            "serial_number",
            "platform_info",
            "algorithm_info",
            "mac_address",
            "firmware_version",
            "legacy_software",
            "last_synced_at",
            "last_error",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["status", "last_synced_at", "last_error", "protocol_verified"]


class AttendanceRecordSerializer(serializers.ModelSerializer):
    device_code = serializers.CharField(source="device.device_id", read_only=True)
    employee_code = serializers.CharField(source="employee.employee_id", read_only=True)
    employee_name = serializers.CharField(source="employee.full_name", read_only=True)

    class Meta:
        model = AttendanceRecord
        fields = [
            "id",
            "event_key",
            "device",
            "device_code",
            "employee",
            "employee_code",
            "employee_name",
            "biometric_employee_id",
            "punch_direction",
            "punched_at",
            "device_timezone",
            "is_demo_data",
            "is_manual_correction",
            "correction_note",
            "received_at",
        ]
        read_only_fields = ["received_at"]


class DailyAttendanceSummarySerializer(serializers.ModelSerializer):
    employee_code = serializers.CharField(source="employee.employee_id", read_only=True)
    employee_name = serializers.CharField(source="employee.full_name", read_only=True)
    department_name = serializers.CharField(
        source="employee.department.name", read_only=True
    )
    shift_name = serializers.CharField(source="shift.name", read_only=True)

    class Meta:
        model = DailyAttendanceSummary
        fields = [
            "id",
            "employee",
            "employee_code",
            "employee_name",
            "department_name",
            "shift",
            "shift_name",
            "attendance_date",
            "first_in",
            "last_out",
            "worked_minutes",
            "late_minutes",
            "overtime_minutes",
            "is_overnight_shift",
            "status",
            "corrected",
            "correction_note",
            "updated_at",
        ]


class AttendanceCorrectionSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=DailyAttendanceSummary.Status.choices)
    first_in = serializers.DateTimeField(required=False, allow_null=True)
    last_out = serializers.DateTimeField(required=False, allow_null=True)
    reason = serializers.CharField(min_length=5, max_length=500)


class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_code = serializers.CharField(source="employee.employee_id", read_only=True)
    employee_name = serializers.CharField(source="employee.full_name", read_only=True)

    class Meta:
        model = LeaveRequest
        fields = [
            "id",
            "employee",
            "employee_code",
            "employee_name",
            "leave_type",
            "start_date",
            "end_date",
            "days_count",
            "reason",
            "status",
            "reviewed_by",
            "reviewed_at",
            "created_at",
        ]
        read_only_fields = ["status", "reviewed_by", "reviewed_at", "created_at"]

    def validate(self, attrs):
        if attrs["end_date"] < attrs["start_date"]:
            raise serializers.ValidationError("end_date cannot be earlier than start_date.")
        attrs["days_count"] = (attrs["end_date"] - attrs["start_date"]).days + 1
        return attrs


class HolidaySerializer(serializers.ModelSerializer):
    class Meta:
        model = Holiday
        fields = ["id", "name", "date", "description", "created_at"]


class DeviceSyncLogSerializer(serializers.ModelSerializer):
    device_code = serializers.CharField(source="device.device_id", read_only=True)

    class Meta:
        model = DeviceSyncLog
        fields = [
            "id",
            "device",
            "device_code",
            "started_at",
            "completed_at",
            "records_received",
            "records_inserted",
            "duplicates_skipped",
            "adapter_used",
            "is_demo_data",
            "status",
            "error_detail",
        ]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            "id",
            "title",
            "message",
            "severity",
            "category",
            "is_read",
            "created_at",
        ]


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = [
            "id",
            "actor_label",
            "entity_type",
            "entity_id",
            "action",
            "summary",
            "metadata",
            "created_at",
        ]


class SyncEventInputSerializer(serializers.Serializer):
    event_key = serializers.CharField(max_length=160)
    biometric_employee_id = serializers.CharField(max_length=64)
    punched_at = serializers.DateTimeField()
    device_timezone = serializers.CharField(max_length=64, default="Asia/Kolkata")
    is_demo_data = serializers.BooleanField(default=False)


class SyncBatchUploadSerializer(serializers.Serializer):
    device_id = serializers.CharField(max_length=32)
    adapter_used = serializers.CharField(max_length=60, default="MockBiometricAdapter")
    is_demo_data = serializers.BooleanField(default=False)
    events = SyncEventInputSerializer(many=True, allow_empty=True)
