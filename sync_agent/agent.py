"""AttendX Windows Biometric Sync Agent.

Continuously polls local LAN terminals (BIO001=IN, BIO002=OUT), prevents
duplicate uploads via local checkpoints, retries failed requests with backoff,
and posts attendance punches over HTTPS to the cloud Django backend.

Does NOT read, store, or transmit fingerprint images or biometric templates.
"""
import argparse
import logging
import os
import signal
import sys
import time
from logging.handlers import RotatingFileHandler
from pathlib import Path
from urllib.parse import urlparse

import requests
import yaml

from adapters import SyncPunchEvent, build_adapter
from checkpoint import CheckpointStore

_STOP_REQUESTED = False


def _handle_stop(_signum: int, _frame) -> None:
    global _STOP_REQUESTED
    _STOP_REQUESTED = True


def setup_logger(log_dir: str) -> logging.Logger:
    folder = Path(log_dir).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    logger = logging.getLogger("attendx.sync_agent")
    logger.setLevel(logging.INFO)
    if logger.handlers:
        return logger

    formatter = logging.Formatter(
        "%(asctime)s [%(levelname)s] %(name)s: %(message)s"
    )
    file_handler = RotatingFileHandler(
        folder / "sync_agent.log", maxBytes=5 * 1024 * 1024, backupCount=5
    )
    file_handler.setFormatter(formatter)
    stream_handler = logging.StreamHandler(sys.stdout)
    stream_handler.setFormatter(formatter)

    logger.addHandler(file_handler)
    logger.addHandler(stream_handler)
    return logger


def validate_endpoint_url(base_url: str, ingest_path: str, allow_insecure_local: bool) -> str:
    parsed = urlparse(base_url)
    host = (parsed.hostname or "").lower()
    if parsed.scheme == "https":
        pass
    elif parsed.scheme == "http" and allow_insecure_local and host in {"127.0.0.1", "localhost"}:
        pass
    else:
        raise ValueError(
            "Cloud API base_url must use https:// (http:// only allowed for localhost testing)."
        )
    return base_url.rstrip("/") + "/" + ingest_path.lstrip("/")


def upload_batch_with_retry(
    *,
    endpoint_url: str,
    token: str,
    device_id: str,
    adapter_name: str,
    is_demo_mode: bool,
    events: list[SyncPunchEvent],
    timeout_seconds: int,
    verify_tls: bool,
    max_retries: int,
    backoff_seconds: int,
    logger: logging.Logger,
) -> bool:
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    body = {
        "device_id": device_id,
        "adapter_used": adapter_name,
        "is_demo_data": is_demo_mode,
        "events": [e.to_payload() for e in events],
    }

    for attempt in range(1, max_retries + 1):
        try:
            resp = requests.post(
                endpoint_url,
                json=body,
                headers=headers,
                timeout=timeout_seconds,
                verify=verify_tls,
            )
            if 200 <= resp.status_code < 300:
                logger.info(
                    "Uploaded %d event(s) for %s (%s). HTTP %d",
                    len(events),
                    device_id,
                    adapter_name,
                    resp.status_code,
                )
                return True
            logger.warning(
                "Upload rejected for %s (attempt %d/%d): HTTP %d %s",
                device_id,
                attempt,
                max_retries,
                resp.status_code,
                resp.text[:240],
            )
        except requests.RequestException as exc:
            logger.warning(
                "Network error uploading %s (attempt %d/%d): %s",
                device_id,
                attempt,
                max_retries,
                exc,
            )
        if attempt < max_retries:
            time.sleep(backoff_seconds * (2 ** (attempt - 1)))
    return False


def run_cycle(
    config: dict,
    store: CheckpointStore,
    endpoint_url: str,
    token: str,
    logger: logging.Logger,
) -> None:
    agent_cfg = config.get("agent", {})
    cloud_cfg = config.get("cloud_api", {})
    tz_name = agent_cfg.get("timezone", "Asia/Kolkata")
    demo_mode = bool(agent_cfg.get("demo_mode", True))

    for device_cfg in config.get("devices", []):
        device_id = device_cfg["device_id"]
        adapter = build_adapter(device_cfg, tz_name)
        is_demo = demo_mode or adapter.adapter_name == "MockBiometricAdapter"

        try:
            ok, msg = adapter.health_check()
            logger.info("[%s] %s", device_id, msg)
            if not ok:
                continue

            since = store.get_checkpoint(device_id)
            raw_events = adapter.pull_new_events(since=since)
            new_events = [e for e in raw_events if not store.has_sent_event(e.event_key)]
            if not new_events:
                logger.info("[%s] No new events since checkpoint.", device_id)
                continue

            uploaded = upload_batch_with_retry(
                endpoint_url=endpoint_url,
                token=token,
                device_id=device_id,
                adapter_name=adapter.adapter_name,
                is_demo_mode=is_demo,
                events=new_events,
                timeout_seconds=int(cloud_cfg.get("timeout_seconds", 20)),
                verify_tls=bool(cloud_cfg.get("verify_tls", True)),
                max_retries=int(agent_cfg.get("max_retries", 4)),
                backoff_seconds=int(agent_cfg.get("retry_backoff_seconds", 3)),
                logger=logger,
            )
            if uploaded:
                latest_ts = max(e.punched_at for e in new_events)
                store.mark_batch_sent(
                    device_id=device_id,
                    event_keys=[e.event_key for e in new_events],
                    latest_ts=latest_ts,
                )
        except NotImplementedError as exc:
            logger.error("[%s] Adapter disabled: %s", device_id, exc)
        except Exception as exc:  # pragma: no cover - defensive service loop guard
            logger.exception("[%s] Unexpected sync cycle error: %s", device_id, exc)


def main() -> None:
    parser = argparse.ArgumentParser(description="AttendX Windows Biometric Sync Agent")
    parser.add_argument(
        "--config",
        default="config.yaml",
        help="Path to YAML configuration file (defaults to config.yaml).",
    )
    parser.add_argument(
        "--once",
        action="store_true",
        help="Run a single sync cycle and exit.",
    )
    args = parser.parse_args()

    with open(args.config, "r", encoding="utf-8") as fh:
        config = yaml.safe_load(fh)

    agent_cfg = config.get("agent", {})
    cloud_cfg = config.get("cloud_api", {})
    logger = setup_logger(agent_cfg.get("log_dir", "logs"))

    token_env = cloud_cfg.get("agent_token_env", "ATTENDX_SYNC_AGENT_TOKEN")
    token = os.getenv(token_env, "").strip()
    if not token:
        logger.error("Environment variable %s is not set. Exiting.", token_env)
        sys.exit(2)

    endpoint_url = validate_endpoint_url(
        cloud_cfg["base_url"],
        cloud_cfg.get("ingest_path", "/api/v1/sync/ingest/"),
        bool(cloud_cfg.get("allow_insecure_localhost", False)),
    )

    if agent_cfg.get("demo_mode", True):
        logger.warning(
            "DEMO MODE ACTIVE: Using MockBiometricAdapter. No physical biometric devices are contacted."
        )

    signal.signal(signal.SIGINT, _handle_stop)
    signal.signal(signal.SIGTERM, _handle_stop)

    store = CheckpointStore(agent_cfg.get("checkpoint_db_path", "state/checkpoints.db"))
    poll_interval = max(5, int(agent_cfg.get("poll_interval_seconds", 30)))
    try:
        while not _STOP_REQUESTED:
            run_cycle(config, store, endpoint_url, token, logger)
            if args.once:
                break
            for _ in range(poll_interval):
                if _STOP_REQUESTED:
                    break
                time.sleep(1)
    finally:
        store.close()
        logger.info("AttendX Sync Agent stopped cleanly.")


if __name__ == "__main__":
    main()
