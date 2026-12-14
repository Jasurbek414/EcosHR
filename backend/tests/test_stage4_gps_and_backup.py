import os
import sys
import tarfile
import tempfile
import unittest

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


class Stage4GpsAndBackupTests(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.old_cwd = os.getcwd()
        os.chdir(BACKEND_DIR)

        self._backups = {}
        for fname in ("settings.json", "superadmin_config.json", "superadmin_logs.json"):
            fpath = os.path.join(BACKEND_DIR, "data", fname)
            if os.path.exists(fpath):
                with open(fpath, "rb") as f:
                    self._backups[fpath] = f.read()

        db_path = os.path.join(self.tmp_dir.name, "test_stage4.db")
        os.environ["DATABASE_URL"] = f"sqlite:///{db_path}"
        os.environ["SECRET_KEY"] = "test-secret-key-for-stage4-verification-112233"
        os.environ["SOCKETIO_ASYNC_MODE"] = "threading"

        from app import create_app
        self.app = create_app()
        self.client = self.app.test_client()

        login_res = self.client.post("/api/auth/login", json={
            "domain": "orient-tech",
            "username": "admin",
            "password": "admin123"
        })
        self.headers = {"Authorization": f"Bearer {login_res.get_json()['token']}"}

    def tearDown(self):
        try:
            from app.models.models import db
            with self.app.app_context():
                db.session.remove()
                db.engine.dispose()
        except Exception:
            pass
        for fpath, raw in self._backups.items():
            with open(fpath, "wb") as f:
                f.write(raw)
        os.chdir(self.old_cwd)
        self.tmp_dir.cleanup()

    def test_01_gps_checkin_geofence_validation_and_logging(self):
        self.client.post("/api/users", headers=self.headers, json={
            "employee_no": "444",
            "name": "GPS Test User"
        })
        # Configure office geofence (Tashkent center, 150m radius)
        self.client.post("/api/settings/mobile_integration", headers=self.headers, json={
            "geofenceEnabled": True,
            "officeCoords": "41.311081, 69.240562",
            "officeRadius": "150"
        })

        # Far away coordinates -> 403 rejected
        far_res = self.client.post("/api/attendance/checkin", headers=self.headers, json={
            "employee_no": "444",
            "latitude": 41.350000,
            "longitude": 69.280000,
            "type": "check_in"
        })
        self.assertEqual(far_res.status_code, 403)

        # Within 150m -> 200 accepted & AccessLog created
        near_res = self.client.post("/api/attendance/checkin", headers=self.headers, json={
            "employee_no": "444",
            "latitude": 41.311100,
            "longitude": 69.240600,
            "type": "check_in"
        })
        self.assertEqual(near_res.status_code, 200)
        self.assertTrue(near_res.get_json()["success"])
        self.assertIn("GPS Check-in", near_res.get_json()["log"]["event_type"])

    def test_02_backup_script_creates_valid_archive(self):
        from scripts.backup_data import create_backup
        archive_path = create_backup(backend_dir=BACKEND_DIR)
        try:
            self.assertTrue(os.path.exists(archive_path))
            with tarfile.open(archive_path, "r:gz") as tar:
                names = tar.getnames()
                self.assertIn("settings.json", names)
                self.assertIn("faceid.db", names)
        finally:
            if os.path.exists(archive_path):
                os.remove(archive_path)


if __name__ == "__main__":
    unittest.main(verbosity=2)
