"""Common Biometric Adapter interface with isolated MockBiometricAdapter.

NOTE: Existing hardware details recorded for reference only:
  - Device Name: X2008
  - Serial Number: BJ2C184160117
  - Platform Information: ZMM200_TFT
  - Fingerprint Algorithm: Finger VX10.0
  - MAC Address: 00:17:61:11:49:38
  - Firmware Version: 8.0.4.2-20160713
  - Existing customer software: eSSL

Exact manufacturer SDK availability and communication protocol are UNVERIFIED.
Do NOT invent proprietary SDK calls. Implement real adapters only after obtaining
official documentation from the vendor/manufacturer.
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from .models import BiometricDevice


@dataclass(frozen=True)
class AttendanceEvent:
    event_key: str
    device_id: str
    biometric_employee_id: str
    punch_direction: str  # "IN" or "OUT"
    punched_at: datetime
    is_demo_data: bool = False


class BiometricAdapter(ABC):
    """Common contract shared by mock, SDK, TCP/IP, and Push/ADMS adapters."""

    adapter_name: str = "BaseAdapter"
    protocol_verified: bool = False

    def __init__(self, device: BiometricDevice) -> None:
        self.device = device

    @abstractmethod
    def test_connection(self) -> tuple[bool, str]:
        """Verify reachability without claiming live hardware unless verified."""

    @abstractmethod
    def fetch_attendance_events(
        self, since: Optional[datetime] = None
    ) -> List[AttendanceEvent]:
        """Fetch raw attendance punch events since checkpoint (no biometric templates)."""


class MockBiometricAdapter(BiometricAdapter):
    """Simulated adapter used strictly for DEMO MODE development and testing."""

    adapter_name = "MockBiometricAdapter"
    protocol_verified = True  # Verified only as an explicit mock simulator

    def test_connection(self) -> tuple[bool, str]:
        return (
            True,
            f"DEMO MODE: Simulated connection OK for {self.device.device_id} ({self.device.purpose}). "
            "No physical hardware was contacted.",
        )

    def fetch_attendance_events(
        self, since: Optional[datetime] = None
    ) -> List[AttendanceEvent]:
        now = datetime.now(timezone.utc)
        sample_ts = (since + timedelta(minutes=5)) if since else now
        if sample_ts > now:
            sample_ts = now
        event_key = f"DEMO-{self.device.device_id}-{sample_ts.strftime('%Y%m%d%H%M%S')}"
        return [
            AttendanceEvent(
                event_key=event_key,
                device_id=self.device.device_id,
                biometric_employee_id="BIO-1001",
                punch_direction=self.device.purpose,
                punched_at=sample_ts,
                is_demo_data=True,
            )
        ]


class VerifiedSDKAdapter(BiometricAdapter):
    """Placeholder for an officially documented vendor SDK integration."""

    adapter_name = "VerifiedSDKAdapter"
    protocol_verified = False

    def test_connection(self) -> tuple[bool, str]:
        raise NotImplementedError(
            "VerifiedSDKAdapter is disabled until the X2008 / eSSL SDK documentation "
            "and licensing are verified with the manufacturer."
        )

    def fetch_attendance_events(
        self, since: Optional[datetime] = None
    ) -> List[AttendanceEvent]:
        raise NotImplementedError(
            "VerifiedSDKAdapter is disabled pending manufacturer SDK verification."
        )


class TCPIPAdapter(BiometricAdapter):
    """Placeholder for a verified LAN TCP/IP protocol implementation."""

    adapter_name = "TCPIPAdapter"
    protocol_verified = False

    def test_connection(self) -> tuple[bool, str]:
        raise NotImplementedError(
            "TCPIPAdapter is disabled until the device TCP/IP protocol specification "
            "for firmware 8.0.4.2-20160713 (ZMM200_TFT) is verified."
        )

    def fetch_attendance_events(
        self, since: Optional[datetime] = None
    ) -> List[AttendanceEvent]:
        raise NotImplementedError(
            "TCPIPAdapter is disabled pending TCP/IP protocol verification."
        )


class PushADMSAdapter(BiometricAdapter):
    """Placeholder for a verified HTTP/HTTPS Push (ADMS/iClock) protocol handler."""

    adapter_name = "PushADMSAdapter"
    protocol_verified = False

    def test_connection(self) -> tuple[bool, str]:
        raise NotImplementedError(
            "PushADMSAdapter is disabled until Push/ADMS support is confirmed "
            "on device serial BJ2C184160117."
        )

    def fetch_attendance_events(
        self, since: Optional[datetime] = None
    ) -> List[AttendanceEvent]:
        raise NotImplementedError(
            "PushADMSAdapter operates via verified device push callbacks (not yet enabled)."
        )


ADAPTER_REGISTRY = {
    BiometricDevice.AdapterType.MOCK: MockBiometricAdapter,
    BiometricDevice.AdapterType.VERIFIED_SDK: VerifiedSDKAdapter,
    BiometricDevice.AdapterType.TCPIP: TCPIPAdapter,
    BiometricDevice.AdapterType.PUSH_ADMS: PushADMSAdapter,
}


def get_adapter_for_device(device: BiometricDevice) -> BiometricAdapter:
    adapter_cls = ADAPTER_REGISTRY.get(device.adapter_type, MockBiometricAdapter)
    return adapter_cls(device)
