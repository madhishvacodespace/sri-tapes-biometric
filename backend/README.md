# AttendX — Django REST API & PostgreSQL Backend

Standalone backend service for AttendX managing employees, shifts (including overnight shifts), departments, leaves, holidays, dual biometric devices (`BIO001` = IN, `BIO002` = OUT), attendance logs, reports, notifications, and audit logs.

## Architecture & Security Principles
- **Zero biometric templates stored**: Only employee biometric IDs, timestamps, and IN/OUT directions are stored.
- **No public exposure of biometric devices**: Devices remain strictly on the company LAN; the local Windows Python Sync Agent pushes punches to `POST /api/v1/sync/ingest/` over HTTPS using a Bearer token (`SYNC_AGENT_TOKEN`).
- **Honest adapter layer**: `MockBiometricAdapter` is isolated for development (`BIOMETRIC_DEMO_MODE=True`). `VerifiedSDKAdapter`, `TCPIPAdapter`, and `PushADMSAdapter` remain disabled until the manufacturer's official protocol documentation for `X2008` (`SN: BJ2C184160117`, `ZMM200_TFT`, `Finger VX10.0`, `MAC: 00:17:61:11:49:38`, `FW: 8.0.4.2-20160713`, legacy software `eSSL`) is verified.
- **Strict auth & CORS**: JWT authentication on management routes, staff-only access for device/audit/shift mutations, constant-time token comparison for sync ingestion, and allowlisted `CORS_ALLOWED_ORIGINS`.

## Quick Start
1. Copy `.env.example` to `.env` and fill strong values for `DJANGO_SECRET_KEY`, `POSTGRES_PASSWORD`, and `SYNC_AGENT_TOKEN`.
2. Start PostgreSQL + Django API:
   ```bash
   docker compose up -d
   ```
3. Create the first admin account:
   ```bash
   docker compose exec api python manage.py createsuperuser
   ```
