import os
import sys
import json
import sqlite3
import tempfile
import unittest

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


class Stage1SecurityAndTenancyTests(unittest.TestCase):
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

        db_path = os.path.join(self.tmp_dir.name, "test_faceid.db")
        # Create a legacy SQLite DB with old single-column UNIQUE on employee_no before app starts
        conn = sqlite3.connect(db_path)
        conn.execute("""
            CREATE TABLE users (
                id INTEGER PRIMARY KEY,
                employee_no VARCHAR(50) UNIQUE NOT NULL,
                name VARCHAR(100) NOT NULL,
                user_type VARCHAR(20) DEFAULT 'normal',
                face_image VARCHAR(200),
                is_active BOOLEAN DEFAULT 1,
                phone VARCHAR(30),
                department VARCHAR(100),
                position VARCHAR(100),
                salary FLOAT DEFAULT 0.0,
                domain VARCHAR(100) DEFAULT 'orient-tech',
                created_at DATETIME
            )
        """)
        conn.execute(
            "INSERT INTO users (employee_no, name, domain) VALUES ('1', 'Legacy User', 'orient-tech')"
        )
        conn.commit()
        conn.close()

        os.environ["DATABASE_URL"] = f"sqlite:///{db_path}"
        os.environ["SECRET_KEY"] = "test-secret-key-for-stage1-verification-123456"
        os.environ["SOCKETIO_ASYNC_MODE"] = "threading"

        from app import create_app
        self.app = create_app()
        self.client = self.app.test_client()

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

    def test_01_protected_endpoints_reject_anonymous_requests(self):
        for method, path in [
            ("GET", "/api/users"),
            ("DELETE", "/api/users/all"),
            ("GET", "/api/settings/all"),
            ("GET", "/api/superadmin/companies"),
            ("POST", "/api/telegram/broadcast"),
        ]:
            res = self.client.open(path, method=method)
            self.assertEqual(res.status_code, 401, f"{method} {path} should require auth")

    def test_02_public_health_and_web_root(self):
        res_root = self.client.get("/")
        self.assertEqual(res_root.status_code, 200)
        res_status = self.client.get("/api/company/status")
        self.assertEqual(res_status.status_code, 200)

    def test_03_login_rejects_backdoors_and_issues_signed_token(self):
        # Random username with admin123 must fail
        bad = self.client.post("/api/auth/login", json={
            "domain": "homiy",
            "username": "jasur",
            "password": "123456"
        })
        self.assertEqual(bad.status_code, 401)

        # Valid orient-tech admin login succeeds
        good = self.client.post("/api/auth/login", json={
            "domain": "orient-tech",
            "username": "admin",
            "password": "admin123"
        })
        self.assertEqual(good.status_code, 200)
        data = good.get_json()
        self.assertTrue(data["success"])
        self.assertTrue(data["token"])

        # Token grants access to /api/users and masks secret bot_token in /api/settings/all
        headers = {"Authorization": f"Bearer {data['token']}"}
        users_res = self.client.get("/api/users", headers=headers)
        self.assertEqual(users_res.status_code, 200)
        self.assertEqual(users_res.get_json()["domain"], "orient-tech")

        settings_res = self.client.get("/api/settings/all", headers=headers)
        self.assertEqual(settings_res.status_code, 200)
        tb = settings_res.get_json()["settings"].get("telegram_bot", {})
        if tb.get("bot_token"):
            self.assertIn("...", tb["bot_token"])

    def test_04_sqlite_migration_allows_same_employee_no_across_tenants(self):
        # Register a second trial company in isolated test settings
        reg = self.client.post("/api/auth/register-trial", json={
            "company_name": "Test Tenant Co",
            "username": "tenantadmin",
            "password": "TenantPass!23",
            "phone": "+998901234599"
        })
        self.assertEqual(reg.status_code, 200)
        reg_data = reg.get_json()
        tenant_token = reg_data["token"]
        tenant_domain = reg_data["domain"]

        # Same employee_no '1' (already exists in orient-tech) must succeed in tenant_domain
        create_res = self.client.post(
            "/api/users",
            headers={"Authorization": f"Bearer {tenant_token}"},
            json={
                "employee_no": "1",
                "name": "Tenant One Employee",
                "department": "IT",
                "position": "Developer",
                "salary": 10000000
            }
        )
        self.assertEqual(create_res.status_code, 200)
        self.assertEqual(create_res.get_json()["user"]["domain"], tenant_domain)

        # Clean up test trial company from data/settings.json
        settings_path = os.path.join(BACKEND_DIR, "data", "settings.json")
        with open(settings_path, "r", encoding="utf-8") as f:
            s = json.load(f)
        s["companies"] = [c for c in s.get("companies", []) if c.get("domain") != tenant_domain]
        with open(settings_path, "w", encoding="utf-8") as f:
            json.dump(s, f, ensure_ascii=False, indent=2)

    def test_05_superadmin_auth_enforcement(self):
        bad_spd = self.client.post("/api/superadmin/login", json={
            "username": "superadmin",
            "password": "wrong",
            "pin": "0000"
        })
        self.assertEqual(bad_spd.status_code, 401)

        good_spd = self.client.post("/api/superadmin/login", json={
            "username": "superadmin",
            "password": "ecos2026!",
            "pin": "2026"
        })
        self.assertEqual(good_spd.status_code, 200)
        spd_token = good_spd.get_json()["token"]

        stats_res = self.client.get(
            "/api/superadmin/stats",
            headers={"Authorization": f"Bearer {spd_token}"}
        )
        self.assertEqual(stats_res.status_code, 200)
        self.assertTrue(stats_res.get_json()["success"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
