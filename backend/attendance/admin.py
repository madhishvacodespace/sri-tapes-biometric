"""Django admin registrations for AttendX models."""
from django.contrib import admin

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

admin.site.register(Department)
admin.site.register(Shift)
admin.site.register(Employee)
admin.site.register(BiometricDevice)
admin.site.register(AttendanceRecord)
admin.site.register(DailyAttendanceSummary)
admin.site.register(LeaveRequest)
admin.site.register(Holiday)
admin.site.register(DeviceSyncLog)
admin.site.register(Notification)
admin.site.register(AuditLog)
