#!/usr/bin/env python3
"""Safe online SQLite + JSON config backup script for EcosHR."""

import datetime
import os
import shutil
import sqlite3
import tarfile
import tempfile

DATA_FILES = [
    "settings.json",
    "companies.json",
    "payments.json",
    "plans.json",
    "bot_data.json",
    "superadmin_config.json",
    "superadmin_logs.json",
    "app_info.json",
]


def create_backup(backend_dir: str | None = None, keep_days: int = 14) -> str:
    """Create a compressed tar.gz backup of faceid.db and JSON data files."""
    if not backend_dir:
        backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = os.path.join(backend_dir, "data")
    backups_dir = os.path.join(backend_dir, "backups")
    os.makedirs(backups_dir, exist_ok=True)

    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    archive_path = os.path.join(backups_dir, f"ecoshr_backup_{ts}.tar.gz")

    with tempfile.TemporaryDirectory() as tmp_stage:
        db_src = os.path.join(data_dir, "faceid.db")
        if os.path.exists(db_src):
            db_dst = os.path.join(tmp_stage, "faceid.db")
            src_conn = sqlite3.connect(db_src)
            dst_conn = sqlite3.connect(db_dst)
            try:
                src_conn.backup(dst_conn)
            finally:
                dst_conn.close()
                src_conn.close()

        for fname in DATA_FILES:
            src_f = os.path.join(data_dir, fname)
            if os.path.exists(src_f):
                shutil.copy2(src_f, os.path.join(tmp_stage, fname))

        with tarfile.open(archive_path, "w:gz") as tar:
            for item in os.listdir(tmp_stage):
                tar.add(os.path.join(tmp_stage, item), arcname=item)

    cutoff = datetime.datetime.now().timestamp() - (keep_days * 86400)
    for fname in os.listdir(backups_dir):
        if fname.startswith("ecoshr_backup_") and fname.endswith(".tar.gz"):
            fpath = os.path.join(backups_dir, fname)
            try:
                if os.path.getmtime(fpath) < cutoff:
                    os.remove(fpath)
            except OSError:
                pass

    return archive_path


if __name__ == "__main__":
    out = create_backup()
    print(f"Backup created: {out} ({os.path.getsize(out)} bytes)")
