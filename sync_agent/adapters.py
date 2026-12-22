"""Sync Agent device adapters — common interface with isolated MockBiometricAdapter.

Do NOT invent SDK calls for the X2008 / eSSL unit (SN: BJ2C184160117, ZMM200_TFT,
FW: 8.0.4.2-20160713). Keep hardware adapters disabled until official vendor
SDK/protocol documentation is verified.
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import List, Optional


@dataclass(frozen=True)
class SyncPunchEvent:
    event_key: str
    device_id: str
    biometric_employee_id: str
    punch_direction: str
    punched_at: datetime
    device_timezone: str
    is_demo_data: bool = False

    def to_payload(self) -> dict:
        return {
            "event_key": self.event_key,
            "biometric_employee_id": self.biometric_employee_id,
            "punched_at": self.punched_at.isoformat(),
            "device_timezone": self.device_timezone,
            "is_demo_data": self.is_demo_data,
        }


class SyncDeviceAdapter(ABC):
    adapter_name: str = "BaseSyncAdapter"
    protocol_verified: bool = False

    def __init__(self, device_cfg: dict, tz_name: str) -> None:
        self.device_cfg = device_cfg
        self.device_id: str = device_cfg["device_id"]
        self.purpose: str = device_cfg["purpose"]
        self.ip_address: str = device_cfg["ip_address"]
        self.port: int = int(device_cfg.get("port", 4370))
        self.tz_name = tz_name

    @abstractmethod
    def health_check(self) -> tuple[bool, str]:
        """Return connectivity status without faking hardware links."""

    @abstractmethod
    def pull_new_events(self, since: Optional[datetime]) -> List[SyncPunchEvent]:
        """Retrieve raw punch events since checkpoint (no fingerprint templates)."""


class MockBiometricAdapter(SyncDeviceAdapter):
    """DEMO MODE simulator — never contacts physical biometric hardware."""

    adapter_name = "MockBiometricAdapter"
    protocol_verified = True

    def health_check(self) -> tuple[bool, str]:
        return (
            True,
            f"DEMO MODE: Simulated health OK for {self.device_id} ({self.purpose}).",
        )

    def pull_new_events(self, since: Optional[datetime]) -> List[SyncPunchEvent]:
        now = datetime.now(timezone.utc)
        ts = (since + timedelta(minutes=2)) if since else now
        if ts > now:
            return []
        sample_id = "BIO-1001" if self.purpose == "IN" else "BIO-1001"
        event_key = f"DEMO-{self.device_id}-{ts.strftime('%Y%m%d%H%M%S')}"
        return [
            SyncPunchEvent(
                event_key=event_key,
                device_id=self.device_id,
                biometric_employee_id=sample_id,
                punch_direction=self.purpose,
                punched_at=ts,
                device_timezone=self.tz_name,
                is_demo_data=True,
            )
        ]


class VerifiedSDKAdapter(SyncDeviceAdapter):
    adapter_name = "VerifiedSDKAdapter"
    protocol_verified = False

    def health_check(self) -> tuple[bool, str]:
        raise NotImplementedError(
            "VerifiedSDKAdapter requires official X2008 / eSSL SDK documentation before activation."
        )

    def pull_new_events(self, since: Optional[datetime]) -> List[SyncPunchEvent]:
        raise NotImplementedError(
            "VerifiedSDKAdapter is disabled pending manufacturer protocol verification."
        )


class TCPIPAdapter(SyncDeviceAdapter):
    adapter_name = "TCPIPAdapter"
    protocol_verified = False

    def health_check(self) -> tuple[bool, str]:
        raise NotImplementedError(
            "TCPIPAdapter is disabled pending ZMM200_TFT / firmware 8.0.4.2-20160713 protocol verification."
        )

    def pull_new_events(self, since: Optional[datetime]) -> List[SyncPunchEvent]:
        raise NotImplementedError(
            "TCPIPAdapter is disabled pending TCP/IP specification verification."
        )


class PushADMSAdapter(SyncDeviceAdapter):
    adapter_name = "PushADMSAdapter"
    protocol_verified = False

    def health_check(self) -> tuple[bool, str]:
        raise NotImplementedError(
            "PushADMSAdapter is disabled until Push/ADMS support is confirmed on device BJ2C184160117."
        )

    def pull_new_events(self, since: Optional[datetime]) -> List[SyncPunchEvent]:
        raise NotImplementedError(
            "PushADMSAdapter relies on verified device push listeners (not yet enabled)."
        )


ADAPTER_MAP = {
    "MockBiometricAdapter": MockBiometricAdapter,
    "VerifiedSDKAdapter": VerifiedSDKAdapter,
    "TCPIPAdapter": TCPIPAdapter,
    "PushADMSAdapter": PushADMSAdapter,
}


def build_adapter(device_cfg: dict, tz_name: str) -> SyncDeviceAdapter:
    name = device_cfg.get("adapter", "MockBiometricAdapter")
    adapter_cls = ADAPTER_MAP.get(name, MockBiometricAdapter)
    return adapter_cls(device_cfg, tz_name)
