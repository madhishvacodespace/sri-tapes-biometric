"""URL routing for the attendance app."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AttendanceExportView,
    AttendanceRecordViewSet,
    AuditLogViewSet,
    BiometricDeviceViewSet,
    DailyAttendanceSummaryViewSet,
    DashboardSummaryView,
    DepartmentViewSet,
    DeviceSyncLogViewSet,
    EmployeeViewSet,
    HolidayViewSet,
    LeaveRequestViewSet,
    NotificationViewSet,
    ShiftViewSet,
    SyncAgentIngestView,
)

router = DefaultRouter()
router.register("departments", DepartmentViewSet)
router.register("shifts", ShiftViewSet)
router.register("employees", EmployeeViewSet)
router.register("devices", BiometricDeviceViewSet)
router.register("attendance-records", AttendanceRecordViewSet)
router.register("daily-summaries", DailyAttendanceSummaryViewSet)
router.register("leaves", LeaveRequestViewSet)
router.register("holidays", HolidayViewSet)
router.register("sync-logs", DeviceSyncLogViewSet)
router.register("notifications", NotificationViewSet)
router.register("audit-logs", AuditLogViewSet)

urlpatterns = [
    path("dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("reports/export/", AttendanceExportView.as_view(), name="attendance-export"),
    path("sync/ingest/", SyncAgentIngestView.as_view(), name="sync-agent-ingest"),
    path("", include(router.urls)),
]
