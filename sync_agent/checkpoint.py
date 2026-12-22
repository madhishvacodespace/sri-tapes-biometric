"""SQLite checkpoint and duplicate-event-key store for the Windows Sync Agent."""
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Optional


class CheckpointStore:
    def __init__(self, db_path: str) -> None:
        self.path = Path(db_path).resolve()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._conn = sqlite3.connect(str(self.path))
        self._init_schema()

    def _init_schema(self) -> None:
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS checkpoints (
                device_id TEXT PRIMARY KEY,
                last_punched_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sent_events (
                event_key TEXT PRIMARY KEY,
                device_id TEXT NOT NULL,
                sent_at TEXT NOT NULL
            )
            """
        )
        self._conn.commit()

    def get_checkpoint(self, device_id: str) -> Optional[datetime]:
        row = self._conn.execute(
            "SELECT last_punched_at FROM checkpoints WHERE device_id = ?",
            (device_id,),
        ).fetchone()
        if not row:
            return None
        return datetime.fromisoformat(row[0])

    def has_sent_event(self, event_key: str) -> bool:
        row = self._conn.execute(
            "SELECT 1 FROM sent_events WHERE event_key = ?",
            (event_key,),
        ).fetchone()
        return row is not None

    def mark_batch_sent(
        self, device_id: str, event_keys: list[str], latest_ts: datetime
    ) -> None:
        now_iso = datetime.utcnow().isoformat()
        with self._conn:
            for key in event_keys:
                self._conn.execute(
                    "INSERT OR IGNORE INTO sent_events (event_key, device_id, sent_at) VALUES (?, ?, ?)",
                    (key, device_id, now_iso),
                )
            self._conn.execute(
                """
                INSERT INTO checkpoints (device_id, last_punched_at, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(device_id) DO UPDATE SET
                    last_punched_at = excluded.last_punched_at,
                    updated_at = excluded.updated_at
                """,
                (device_id, latest_ts.isoformat(), now_iso),
            )

    def close(self) -> None:
        self._conn.close()
