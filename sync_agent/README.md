# AttendX — Windows Python Biometric Sync Agent

Standalone background agent designed to run on the company's local Windows computer inside the LAN, polling `BIO001` (**IN**) and `BIO002` (**OUT**) and pushing deduplicated attendance punches over HTTPS to the cloud Django API.

## Security & Hardware Rules
- **Never expose biometric device ports to the public internet.**
- **No fingerprint templates or images** are read, stored, or transmitted.
- **Keep tokens in Windows Environment Variables** (`ATTENDX_SYNC_AGENT_TOKEN`), never inside `config.yaml`.
- **Protocol Verification Required** before switching from `MockBiometricAdapter` (`DEMO MODE`) to a real adapter for:
  - Device Name: `X2008`
  - Serial Number: `BJ2C184160117`
  - Platform: `ZMM200_TFT`
  - Algorithm: `Finger VX10.0`
  - MAC Address: `00:17:61:11:49:38`
  - Firmware: `8.0.4.2-20160713`
  - Legacy software: `eSSL`

## Setup on Windows
1. Install Python 3.11+ and dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
2. Copy `config.example.yaml` to `config.yaml` and update your backend HTTPS URL and local LAN IPs.
3. Set the agent token securely:
   ```powershell
   setx ATTENDX_SYNC_AGENT_TOKEN "your-high-entropy-token-matching-django"
   ```
4. Test a single DEMO MODE sync cycle:
   ```powershell
   python agent.py --config config.yaml --once
   ```
5. Run continuously as a Windows background service using **NSSM** (`nssm install AttendXSyncAgent`) or **Windows Task Scheduler** (`At startup`, restart on failure).
