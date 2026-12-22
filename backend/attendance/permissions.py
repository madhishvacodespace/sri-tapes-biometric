"""Custom DRF permission classes for AttendX backend."""
import secrets

from django.conf import settings
from rest_framework.permissions import BasePermission


class HasValidSyncAgentToken(BasePermission):
    """Authorizes local Windows Python Sync Agent HTTPS uploads via Bearer token."""

    message = "Valid Sync Agent Bearer token required."

    def has_permission(self, request, view) -> bool:
        expected = getattr(settings, "SYNC_AGENT_TOKEN", "")
        if not expected:
            return False
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return False
        provided = auth_header[len("Bearer ") :].strip()
        if not provided:
            return False
        return secrets.compare_digest(provided, expected)


class IsAdminOrStaff(BasePermission):
    """Restricts destructive/configuration endpoints to staff/admin users."""

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
