"""Database schema for AttendX — zero fingerprint images or templates stored."""
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Department(models.Model):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=120, unique=True)
    manager_name = models.CharField(max_length=120, blank=True, default="")
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return f"{self.name} ({self.code})"


class Shift(models.Model):
    name = models.CharField(max_length=100, unique=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    grace_period_minutes = models.PositiveIntegerField(default=15)
    half_day_threshold_minutes = models.PositiveIntegerField(default=240)
    is_overnight = models.BooleanField(
        default=False,
        help_text="True when end_time falls on the next calendar day.",
    )
    description = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["start_time", "name"]

    def __str__(self) -> str:
        flag = " (Overnight)" if self.is_overnight else ""
        return f"{self.name} {self.start_time}-{self.end_time}{flag}"


class Employee(models.Model):
    class EmploymentStatus(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        INACTIVE = "INACTIVE", "Inactive"
        ON_LEAVE = "ON_LEAVE", "On Leave"

    employee_id = models.CharField(max_length=32, unique=True, db_index=True)
    full_name = models.CharField(max_length=160)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=32, blank=True, default="")
    department = models.ForeignKey(
        Department, on_delete=models.PROTECT, related_name="employees"
    )
    designation = models.CharField(max_length=120, blank=True, default="")
    joining_date = models.DateField()
    shift = models.ForeignKey(
        Shift, on_delete=models.PROTECT, related_name="employees"
    )
    biometric_employee_id = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        help_text="Consistent enrollment ID mapped across BIO001 and BIO002.",
    )
    employment_status = models.CharField(
        max_length=20,
        choices=EmploymentStatus.choices,
        default=EmploymentStatus.ACTIVE,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["employee_id"]
        indexes = [
            models.Index(fields=["department", "employment_status"]),
            models.Index(fields=["shift", "employment_status"]),
        ]

    def __str__(self) -> str:
        return f"{self.employee_id} - {self.full_name}"


class BiometricDevice(models.Model):
    class Purpose(models.TextChoices):
        IN = "IN", "Main Entrance (IN)"
        OUT = "OUT", "Main Exit (OUT)"

    class AdapterType(models.TextChoices):
        MOCK = "MockBiometricAdapter", "Mock Adapter (DEMO MODE)"
        VERIFIED_SDK = "VerifiedSDKAdapter", "Verified SDK Adapter (Pending)"
        TCPIP = "TCPIPAdapter", "TCP/IP Adapter (Pending)"
        PUSH_ADMS = "PushADMSAdapter", "Push/ADMS Adapter (Pending)"

    class ConnectionStatus(models.TextChoices):
        CONNECTED = "CONNECTED", "Connected"
        DISCONNECTED = "DISCONNECTED", "Disconnected"
        SYNCHRONIZING = "SYNCHRONIZING", "Synchronizing"
        ERROR = "ERROR", "Connection Error"

    device_id = models.CharField(max_length=32, unique=True, db_index=True)
    name = models.CharField(max_length=120)
    location = models.CharField(max_length=160, blank=True, default="")
    purpose = models.CharField(max_length=3, choices=Purpose.choices, db_index=True)
    ip_address = models.GenericIPAddressField(
        protocol="both",
        help_text="Private LAN IPv4/IPv6 reachable only by the local Windows Sync Agent.",
    )
    port = models.PositiveIntegerField(
        default=4370, validators=[MinValueValidator(1), MaxValueValidator(65535)]
    )
    connection_type = models.CharField(max_length=40, default="TCP/IP (Unverified)")
    adapter_type = models.CharField(
        max_length=40, choices=AdapterType.choices, default=AdapterType.MOCK
    )
    protocol_verified = models.BooleanField(default=False)
    is_enabled = models.BooleanField(default=True)
    status = models.CharField(
        max_length=20,
        choices=ConnectionStatus.choices,
        default=ConnectionStatus.DISCONNECTED,
    )
    # Recorded hardware metadata (verification pending with manufacturer)
    device_model = models.CharField(max_length=80, blank=True, default="X2008")
    serial_number = models.CharField(max_length=80, blank=True, default="")
    platform_info = models.CharField(max_length=80, blank=True, default="")
    algorithm_info = models.CharField(max_length=80, blank=True, default="")
    mac_address = models.CharField(max_length=32, blank=True, default="")
    firmware_version = models.CharField(max_length=80, blank=True, default="")
    legacy_software = models.CharField(max_length=80, blank=True, default="")
    last_synced_at = models.DateTimeField(null=True, blank=True)
    last_error = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["device_id"]

    def __str__(self) -> str:
        return f"{self.device_id} ({self.purpose}) - {self.name}"


class AttendanceRecord(models.Model):
    """Immutable raw attendance punch from BIO001 (IN) or BIO002 (OUT)."""

    class PunchDirection(models.TextChoices):
        IN = "IN", "IN"
        OUT = "OUT", "OUT"

    event_key = models.CharField(
        max_length=160,
        unique=True,
        db_index=True,
        help_text="Deterministic idempotency key from Sync Agent to prevent duplicate punches.",
    )
    device = models.ForeignKey(
        BiometricDevice, on_delete=models.PROTECT, related_name="attendance_records"
    )
    employee = models.ForeignKey(
        Employee,
        on_delete=models.PROTECT,
        related_name="attendance_records",
        null=True,
        blank=True,
    )
    biometric_employee_id = models.CharField(max_length=64, db_index=True)
    punch_direction = models.CharField(
        max_length=3, choices=PunchDirection.choices, db_index=True
    )
    punched_at = models.DateTimeField(db_index=True)
    device_timezone = models.CharField(max_length=64, default="Asia/Kolkata")
    is_demo_data = models.BooleanField(default=False)
    is_manual_correction = models.BooleanField(default=False)
    correction_note = models.TextField(blank=True, default="")
    corrected_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="attendance_corrections",
    )
    received_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-punched_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["device", "biometric_employee_id", "punched_at"],
                name="uniq_device_bio_punch_time",
            )
        ]
        indexes = [
            models.Index(fields=["employee", "punched_at"]),
            models.Index(fields=["punch_direction", "punched_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.biometric_employee_id} {self.punch_direction} @ {self.punched_at.isoformat()}"


class DailyAttendanceSummary(models.Model):
    """Derived daily shift-aware attendance summary supporting overnight shifts and overtime."""

    class Status(models.TextChoices):
        PRESENT = "PRESENT", "Present"
        ABSENT = "ABSENT", "Absent"
        LATE = "LATE", "Late"
        ON_LEAVE = "ON_LEAVE", "On Leave"
        HALF_DAY = "HALF_DAY", "Half Day"
        MISSING_OUT = "MISSING_OUT", "Missing OUT"
        HOLIDAY = "HOLIDAY", "Holiday"

    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE, related_name="daily_summaries"
    )
    shift = models.ForeignKey(
        Shift, on_delete=models.PROTECT, related_name="daily_summaries"
    )
    attendance_date = models.DateField(db_index=True)
    first_in = models.DateTimeField(null=True, blank=True)
    last_out = models.DateTimeField(null=True, blank=True)
    worked_minutes = models.PositiveIntegerField(default=0)
    late_minutes = models.PositiveIntegerField(default=0)
    overtime_minutes = models.PositiveIntegerField(default=0)
    is_overnight_shift = models.BooleanField(default=False)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ABSENT, db_index=True
    )
    corrected = models.BooleanField(default=False)
    correction_note = models.TextField(blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-attendance_date", "employee__employee_id"]
        constraints = [
            models.UniqueConstraint(
                fields=["employee", "attendance_date"],
                name="uniq_employee_attendance_date",
            )
        ]
        indexes = [
            models.Index(fields=["attendance_date", "status"]),
        ]

    def __str__(self) -> str:
        return f"{self.employee.employee_id} - {self.attendance_date} ({self.status})"


class LeaveRequest(models.Model):
    class LeaveType(models.TextChoices):
        ANNUAL = "ANNUAL", "Annual Leave"
        SICK = "SICK", "Sick Leave"
        CASUAL = "CASUAL", "Casual Leave"
        UNPAID = "UNPAID", "Unpaid Leave"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE, related_name="leave_requests"
    )
    leave_type = models.CharField(max_length=20, choices=LeaveType.choices)
    start_date = models.DateField(db_index=True)
    end_date = models.DateField()
    days_count = models.PositiveIntegerField(default=1)
    reason = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_leaves",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["employee", "status"]),
            models.Index(fields=["start_date", "end_date"]),
        ]


class Holiday(models.Model):
    name = models.CharField(max_length=120)
    date = models.DateField(unique=True, db_index=True)
    description = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["date"]

    def __str__(self) -> str:
        return f"{self.date} - {self.name}"


class DeviceSyncLog(models.Model):
    class Status(models.TextChoices):
        SUCCESS = "SUCCESS", "Success"
        PARTIAL = "PARTIAL", "Partial"
        CONNECTION_ERROR = "CONNECTION_ERROR", "Connection Error"

    device = models.ForeignKey(
        BiometricDevice, on_delete=models.CASCADE, related_name="sync_logs"
    )
    started_at = models.DateTimeField(auto_now_add=True, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    records_received = models.PositiveIntegerField(default=0)
    records_inserted = models.PositiveIntegerField(default=0)
    duplicates_skipped = models.PositiveIntegerField(default=0)
    adapter_used = models.CharField(max_length=60, default="MockBiometricAdapter")
    is_demo_data = models.BooleanField(default=False)
    status = models.CharField(
        max_length=24, choices=Status.choices, default=Status.SUCCESS
    )
    error_detail = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["-started_at"]


class Notification(models.Model):
    class Severity(models.TextChoices):
        INFO = "INFO", "Info"
        WARNING = "WARNING", "Warning"
        ERROR = "ERROR", "Error"

    title = models.CharField(max_length=160)
    message = models.TextField()
    severity = models.CharField(
        max_length=16, choices=Severity.choices, default=Severity.INFO
    )
    category = models.CharField(max_length=40, default="SYSTEM")
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class AuditLog(models.Model):
    """Immutable administrative audit trail for logins, CRUD, syncs, and corrections."""

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    actor_label = models.CharField(max_length=120, default="system")
    entity_type = models.CharField(max_length=60, db_index=True)
    entity_id = models.CharField(max_length=64, blank=True, default="")
    action = models.CharField(max_length=80)
    summary = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["entity_type", "created_at"]),
        ]
