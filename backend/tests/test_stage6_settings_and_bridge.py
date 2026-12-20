import http.server
import json
import os
import socketserver
import sys
import tempfile
import threading
import unittest

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


class _MockEcosBridgeHandler(http.server.BaseHTTPRequestHandler):
    recorded_paths = []

    def log_message(self, format, *args):
        return

    def do_GET(self):
        if self.path.startswith("/devices"):
            body = json.dumps({
                "devices": [
                    {"lUserID": 7, "deviceID": "SN-ECOS-77", "serial": "SN-ECOS-77"},
                    {"lUserID": 8, "deviceID": "OTHER-TERM", "serial": "OTHER-TERM"},
                ]
            }).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_response(404)
            self.end_headers()

    def do_POST(self):
        _MockEcosBridgeHandler.recorded_paths.append(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        if length:
            self.rfile.read(length)
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"statusCode":1,"statusString":"OK"}')


class Stage6SettingsAndBridgeTests(unittest.TestCase):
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

        settings_path = os.path.join(BACKEND_DIR, "data", "settings.json")
        with open(settings_path, "r", encoding="utf-8") as f:
            sdata = json.load(f)
        sdata["devices"] = []
        sdata["departments"] = []
        with open(settings_path, "w", encoding="utf-8") as f:
            json.dump(sdata, f, ensure_ascii=False, indent=2)

        db_path = os.path.join(self.tmp_dir.name, "test_stage6.db")
        os.environ["DATABASE_URL"] = f"sqlite:///{db_path}"
        os.environ["SECRET_KEY"] = "test-secret-key-for-stage6-standalone-123456"
        os.environ["SOCKETIO_ASYNC_MODE"] = "threading"
        os.environ.pop("ISUP_BRIDGE_URL", None)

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

        with self.app.app_context():
            akfa_tok = create_auth_token({
                "username": "akfa_admin",
                "domain": "akfa-active",
                "roleKey": "ADMIN"
            })
        self.akfa_headers = {"Authorization": f"Bearer {akfa_tok}"}

    def tearDown(self):
        os.environ.pop("ISUP_BRIDGE_URL", None)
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

    def test_01_departments_are_isolated_per_company(self):
        r1 = self.client.post("/api/departments", headers=self.ori_headers, json={"name": "Orient IT", "code": "OIT"})
        self.assertEqual(r1.status_code, 200)
        ori_dep_id = r1.get_json()["departments"][0]["id"]

        r2 = self.client.post("/api/departments", headers=self.akfa_headers, json={"name": "Akfa Lab", "code": "AL"})
        self.assertEqual(r2.status_code, 200)
        akfa_deps = r2.get_json()["departments"]
        self.assertEqual([d["name"] for d in akfa_deps], ["Akfa Lab"])

        # Cross-company edit/delete blocked with 404
        self.assertEqual(
            self.client.post("/api/departments", headers=self.akfa_headers, json={"id": ori_dep_id, "name": "Hacked"}).status_code,
            404
        )
        self.assertEqual(
            self.client.delete(f"/api/departments/{ori_dep_id}", headers=self.akfa_headers).status_code,
            404
        )

    def test_02_company_users_real_crud_and_login(self):
        c_res = self.client.post("/api/company/users", headers=self.akfa_headers, json={
            "fullName": "Akfa HR",
            "username": "akfa_hr",
            "password": "secret99",
            "role": "HR Menejer",
            "roleKey": "hr"
        })
        self.assertEqual(c_res.status_code, 200)
        u_obj = c_res.get_json()["user"]
        self.assertNotIn("password_hash", u_obj)
        self.assertNotIn("password", u_obj)

        # Orient Tech cannot see Akfa's user
        ori_users = self.client.get("/api/company/users", headers=self.ori_headers).get_json()["users"]
        self.assertFalse(any(u["username"] == "akfa_hr" for u in ori_users))

        # Created user can actually log in under akfa-active
        login_res = self.client.post("/api/auth/login", json={
            "domain": "akfa-active",
            "username": "akfa_hr",
            "password": "secret99"
        })
        self.assertEqual(login_res.status_code, 200)
        self.assertTrue(login_res.get_json()["success"])

        # Blocking user prevents login
        self.client.put(f"/api/company/users/{u_obj['id']}", headers=self.akfa_headers, json={"status": "blocked"})
        blocked_login = self.client.post("/api/auth/login", json={
            "domain": "akfa-active",
            "username": "akfa_hr",
            "password": "secret99"
        })
        self.assertEqual(blocked_login.status_code, 401)

    def test_03_scoped_settings_and_telegram_isolation(self):
        self.client.post("/api/settings/schedule_info", headers=self.akfa_headers, json={"workStart": "08:30"})
        ori_settings = self.client.get("/api/settings/all", headers=self.ori_headers).get_json()["settings"]
        akfa_settings = self.client.get("/api/settings/all", headers=self.akfa_headers).get_json()["settings"]
        self.assertEqual(akfa_settings["schedule_info"]["workStart"], "08:30")
        self.assertNotEqual(ori_settings.get("schedule_info", {}).get("workStart"), "08:30")

    def test_04_independent_bridge_sync_and_devserial_push(self):
        _MockEcosBridgeHandler.recorded_paths = []
        with socketserver.TCPServer(("127.0.0.1", 0), _MockEcosBridgeHandler) as httpd:
            port = httpd.server_address[1]
            t = threading.Thread(target=httpd.serve_forever, daemon=True)
            t.start()
            try:
                os.environ["ISUP_BRIDGE_URL"] = f"http://127.0.0.1:{port}"
                self.client.post("/api/devices", headers=self.akfa_headers, json={
                    "name": "Akfa ISUP",
                    "serialNumber": "SN-ECOS-77",
                    "connectionType": "isup"
                })
                # Populate connected_devices as health loop would for registered SN-ECOS-77 only
                self.isup.connected_devices["SN-ECOS-77"] = {
                    "id": "SN-ECOS-77",
                    "serialNumber": "SN-ECOS-77",
                    "status": "online",
                    "last_seen": 9999999999,
                    "source": "bridge",
                    "domain": "akfa-active",
                    "lUserID": 7,
                }
                res = self.isup.push_user_and_face("105", "Alisher", allowed_device_ids=["SN-ECOS-77"])
                self.assertTrue(res["success"])
                self.assertTrue(any("devSerial=SN-ECOS-77" in p for p in _MockEcosBridgeHandler.recorded_paths))
            finally:
                httpd.shutdown()


if __name__ == "__main__":
    unittest.main(verbosity=2)
