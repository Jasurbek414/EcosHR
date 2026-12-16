import json
import os
import sys
import tempfile
import time
import unittest

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


class Stage5FaceIdIsolationTests(unittest.TestCase):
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

        # Clean settings.json devices cleanly for isolated test state
        settings_path = os.path.join(BACKEND_DIR, "data", "settings.json")
        with open(settings_path, "r", encoding="utf-8") as f:
            sdata = json.load(f)
        sdata["devices"] = []
        with open(settings_path, "w", encoding="utf-8") as f:
            json.dump(sdata, f, ensure_ascii=False, indent=2)

        db_path = os.path.join(self.tmp_dir.name, "test_stage5.db")
        os.environ["DATABASE_URL"] = f"sqlite:///{db_path}"
        os.environ["SECRET_KEY"] = "test-secret-key-for-stage5-isolation-987654"
        os.environ["SOCKETIO_ASYNC_MODE"] = "threading"
        os.environ["ALLOW_SHARED_ISUP_BRIDGE"] = "false"

        from app import create_app
        from app.services.isup_service import ISUP5Server
        from app.utils.security import create_auth_token

        self.app = create_app()
        self.isup = ISUP5Server(key="Ecos2026", app=self.app)
        self.app.isup_server = self.isup
        self.client = self.app.test_client()

        login_ori = self.client.post("/api/auth/login", json={
            "domain": "orient-tech",
            "username": "admin",
            "password": "admin123"
        })
        self.ori_headers = {"Authorization": f"Bearer {login_ori.get_json()['token']}"}

        # Second independent company token
        with self.app.app_context():
            akfa_tok = create_auth_token({
                "username": "akfa_admin",
                "domain": "akfa-medline",
                "roleKey": "ADMIN"
            })
        self.akfa_headers = {"Authorization": f"Bearer {akfa_tok}"}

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

    def test_01_devices_and_serial_numbers_are_strictly_isolated_per_company(self):
        # Orient Tech registers SN-ORI-01
        r1 = self.client.post("/api/devices", headers=self.ori_headers, json={
            "name": "Orient Gate",
            "serialNumber": "SN-ORI-01",
            "connectionType": "isup"
        })
        self.assertEqual(r1.status_code, 200)
        ori_dev_id = r1.get_json()["device"]["id"]

        # Akfa tries to claim the exact same serialNumber -> 409 Conflict
        r_dup = self.client.post("/api/devices", headers=self.akfa_headers, json={
            "name": "Hijack Attempt",
            "serialNumber": "SN-ORI-01",
            "connectionType": "isup"
        })
        self.assertEqual(r_dup.status_code, 409)

        # Akfa registers its own SN-AKFA-01
        r2 = self.client.post("/api/devices", headers=self.akfa_headers, json={
            "name": "Akfa Lobby",
            "serialNumber": "SN-AKFA-01",
            "connectionType": "isup"
        })
        self.assertEqual(r2.status_code, 200)

        # List visibility check
        ori_list = self.client.get("/api/devices", headers=self.ori_headers).get_json()["devices"]
        akfa_list = self.client.get("/api/devices", headers=self.akfa_headers).get_json()["devices"]
        self.assertEqual([d["serialNumber"] for d in ori_list], ["SN-ORI-01"])
        self.assertEqual([d["serialNumber"] for d in akfa_list], ["SN-AKFA-01"])

        # Cross-company PUT / DELETE / open_door / reboot / ping blocked with 404
        self.assertEqual(
            self.client.put(f"/api/devices/{ori_dev_id}", headers=self.akfa_headers, json={"name": "Hacked"}).status_code,
            404
        )
        self.assertEqual(
            self.client.delete(f"/api/devices/{ori_dev_id}", headers=self.akfa_headers).status_code,
            404
        )
        self.assertEqual(
            self.client.post(f"/api/devices/{ori_dev_id}/open_door", headers=self.akfa_headers).status_code,
            404
        )
        self.assertEqual(
            self.client.post("/api/device/reboot", headers=self.akfa_headers, json={"terminalId": ori_dev_id}).status_code,
            404
        )

    def test_02_unauthenticated_and_cross_company_isup_status_never_leaks_foreign_devices(self):
        self.client.post("/api/devices", headers=self.ori_headers, json={
            "name": "Orient Gate",
            "serialNumber": "SN-ORI-LIVE",
            "connectionType": "isup"
        })
        now = time.time()
        # Simulate live connected devices including a foreign CRM terminal & Orient's terminal
        self.isup.connected_devices["TERMMKT12"] = {
            "id": "TERMMKT12",
            "name": "Terminal (GH2082492)",
            "model": "Hikvision MinMoe (ISUP 5.0)",
            "serialNumber": "GH2082492",
            "ip": "62.169.27.106",
            "port": 7660,
            "status": "online",
            "last_seen": now,
            "domain": None,
        }
        self.isup.connected_devices["SN-ORI-LIVE"] = {
            "id": "SN-ORI-LIVE",
            "name": "Orient Gate",
            "model": "Hikvision MinMoe (ISUP 5.0)",
            "serialNumber": "SN-ORI-LIVE",
            "ip": "1.2.3.4",
            "port": 7660,
            "status": "online",
            "last_seen": now,
            "domain": "orient-tech",
        }

        # Sync never auto-adds foreign device TERMMKT12 into settings.json
        self.isup._sync_device_with_settings(self.isup.connected_devices["TERMMKT12"])
        ori_devs = self.client.get("/api/devices", headers=self.ori_headers).get_json()["devices"]
        self.assertFalse(any(d["serialNumber"] == "GH2082492" for d in ori_devs))

        # Unauthenticated /api/isup/status hides all devices
        anon_res = self.client.get("/api/isup/status").get_json()
        self.assertEqual(anon_res["online_count"], 0)
        self.assertEqual(anon_res["devices"], [])

        # Orient sees only SN-ORI-LIVE (NOT TERMMKT12); Akfa sees 0
        ori_status = self.client.get("/api/isup/status", headers=self.ori_headers).get_json()
        self.assertEqual([d["serialNumber"] for d in ori_status["devices"]], ["SN-ORI-LIVE"])

        akfa_status = self.client.get("/api/isup/status", headers=self.akfa_headers).get_json()
        self.assertEqual(akfa_status["devices"], [])

    def test_03_webhook_and_isup_events_never_cross_company_boundaries(self):
        self.client.post("/api/devices", headers=self.ori_headers, json={
            "name": "Orient Gate",
            "serialNumber": "SN-ORI-99",
            "connectionType": "isup"
        })
        self.client.post("/api/devices", headers=self.akfa_headers, json={
            "name": "Akfa Gate",
            "serialNumber": "SN-AKFA-99",
            "connectionType": "isup"
        })

        # Unregistered terminal webhook without valid domain -> 403 rejected
        bad_anon = self.client.post("/api/events/webhook", json={
            "AccessControllerEvent": {"serialNo": "UNKNOWN-CRM-999", "employeeNoString": "101"}
        })
        self.assertEqual(bad_anon.status_code, 403)

        # Cross-domain spoof (?domain=akfa-medline using Orient's SN-ORI-99) -> 403 rejected
        bad_spoof = self.client.post("/api/events/webhook?domain=akfa-medline", json={
            "AccessControllerEvent": {"serialNo": "SN-ORI-99", "employeeNoString": "101"}
        })
        self.assertEqual(bad_spoof.status_code, 403)

        # ISUP alarm from unregistered foreign terminal -> ignored, zero AccessLogs saved
        self.isup._save_access_log("777", "Foreign CRM User", "Face ID", 99.0, "", "10.0.0.99", device_id="TERMMKT12")
        ori_logs = self.client.get("/api/logs", headers=self.ori_headers).get_json()["logs"]
        akfa_logs = self.client.get("/api/logs", headers=self.akfa_headers).get_json()["logs"]
        self.assertFalse(any(l["employee_no"] == "777" for l in ori_logs))
        self.assertFalse(any(l["employee_no"] == "777" for l in akfa_logs))

        # ISUP alarm from Akfa's registered SN-AKFA-99 goes ONLY to Akfa, never Orient
        self.isup._save_access_log("888", "Akfa Worker", "Face ID", 99.0, "", "10.0.0.88", device_id="SN-AKFA-99")
        ori_logs = self.client.get("/api/logs", headers=self.ori_headers).get_json()["logs"]
        akfa_logs = self.client.get("/api/logs", headers=self.akfa_headers).get_json()["logs"]
        self.assertFalse(any(l["employee_no"] == "888" for l in ori_logs))
        self.assertTrue(any(l["employee_no"] == "888" for l in akfa_logs))


if __name__ == "__main__":
    unittest.main(verbosity=2)
