import os
import sys
import tempfile
import unittest

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


class Stage3FaceIdAndIsupTests(unittest.TestCase):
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

        db_path = os.path.join(self.tmp_dir.name, "test_stage3.db")
        os.environ["DATABASE_URL"] = f"sqlite:///{db_path}"
        os.environ["SECRET_KEY"] = "test-secret-key-for-stage3-verification-654321"
        os.environ["SOCKETIO_ASYNC_MODE"] = "threading"

        from app import create_app
        from app.services.isup_service import ISUP5Server
        self.app = create_app()
        self.isup = ISUP5Server(key="Ecos2026", app=self.app)
        self.app.isup_server = self.isup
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

    def test_01_sync_all_and_reboot_require_admin_and_respond(self):
        self.assertEqual(self.client.post("/api/sync/all").status_code, 401)
        self.assertEqual(self.client.post("/api/device/reboot").status_code, 401)

        self.client.post("/api/devices", headers=self.headers, json={
            "name": "Orient Bosh Terminal",
            "serialNumber": "TERM-01",
            "connectionType": "isup"
        })
        self.client.post("/api/users", headers=self.headers, json={
            "employee_no": "321",
            "name": "Test Biometric User"
        })
        sync_res = self.client.post("/api/sync/all", headers=self.headers, json={})
        self.assertEqual(sync_res.status_code, 200)
        self.assertEqual(sync_res.get_json()["total"], 1)

        reb_res = self.client.post("/api/device/reboot", headers=self.headers, json={"terminalId": "TERM-01"})
        self.assertEqual(reb_res.status_code, 400)
        self.assertIn("terminal", reb_res.get_json()["error"].lower())

    def test_02_events_webhook_persists_access_log(self):
        self.client.post("/api/devices", headers=self.headers, json={
            "name": "Orient Webhook Terminal",
            "serialNumber": "ORI-SN-555",
            "connectionType": "isup"
        })
        self.client.post("/api/users", headers=self.headers, json={
            "employee_no": "555",
            "name": "Jasur Terminal Test"
        })
        ev_res = self.client.post("/api/events/webhook", json={
            "AccessControllerEvent": {
                "serialNo": "ORI-SN-555",
                "employeeNoString": "555",
                "name": "Jasur Terminal Test",
                "eventType": "Face ID",
                "subEventType": 75
            }
        })
        self.assertEqual(ev_res.status_code, 200)
        logs_res = self.client.get("/api/logs", headers=self.headers)
        logs = logs_res.get_json()["logs"]
        self.assertTrue(any(l["employee_no"] == "555" for l in logs))

    def test_03_isup_service_has_bridge_methods(self):
        self.assertTrue(hasattr(self.isup, "_sync_device_with_settings"))
        self.assertTrue(hasattr(self.isup, "push_user_and_face"))
        self.assertTrue(hasattr(self.isup, "reboot_device"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
