import io
import os
import sys
import tempfile
import unittest

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


class Stage2HrCrudTests(unittest.TestCase):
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

        db_path = os.path.join(self.tmp_dir.name, "test_stage2.db")
        os.environ["DATABASE_URL"] = f"sqlite:///{db_path}"
        os.environ["SECRET_KEY"] = "test-secret-key-for-stage2-verification-987654"
        os.environ["SOCKETIO_ASYNC_MODE"] = "threading"

        from app import create_app
        self.app = create_app()
        self.client = self.app.test_client()

        login_res = self.client.post("/api/auth/login", json={
            "domain": "orient-tech",
            "username": "admin",
            "password": "admin123"
        })
        self.token = login_res.get_json()["token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}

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

    def test_01_employee_crud_and_meta_persistence(self):
        res = self.client.post("/api/users", headers=self.headers, json={
            "employee_no": "777",
            "name": "Azizbek Karimov",
            "department": "IT",
            "position": "Backend Developer",
            "salary": 15000000,
            "work_mode": "oybay"
        })
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()["user"]["employee_no"], "777")

        upd = self.client.put("/api/users/777", headers=self.headers, json={
            "hiring_data": {"orderNumber": "BUY-99/K"},
            "schedule_data": {"startTime": "09:00", "endTime": "18:00"}
        })
        self.assertEqual(upd.status_code, 200)
        u = upd.get_json()["user"]
        self.assertEqual(u["hiring_data"]["orderNumber"], "BUY-99/K")
        self.assertEqual(u["schedule_data"]["startTime"], "09:00")

    def test_02_timesheet_reflects_real_logs_and_approved_leaves(self):
        import datetime
        from app.models.models import AccessLog, db

        self.client.post("/api/users", headers=self.headers, json={
            "employee_no": "888",
            "name": "Madina Alieva",
            "department": "Moliya",
            "salary": 12000000
        })

        # Insert real AccessLog for 2026-12-01 (late arrival 09:25) & 2026-12-02 (on-time 08:50)
        with self.app.app_context():
            db.session.add(AccessLog(
                employee_no="888",
                name="Madina Alieva",
                event_type="Face ID",
                event_time=datetime.datetime(2026, 12, 1, 9, 25, 0),
                domain="orient-tech"
            ))
            db.session.add(AccessLog(
                employee_no="888",
                name="Madina Alieva",
                event_type="Face ID",
                event_time=datetime.datetime(2026, 12, 2, 8, 50, 0),
                domain="orient-tech"
            ))
            db.session.commit()

        # Approve leave on 2026-12-03
        lv_res = self.client.post("/api/leaves", headers=self.headers, json={
            "employeeId": "888",
            "employeeName": "Madina Alieva",
            "startDate": "2026-12-03",
            "endDate": "2026-12-03",
            "type": "Mehnat ta'tili"
        })
        self.assertEqual(lv_res.status_code, 200)
        lv_id = lv_res.get_json()["leave"]["id"]
        self.client.post(f"/api/leaves/{lv_id}/decision", headers=self.headers, json={"status": "Approved"})

        ts_res = self.client.get(
            "/api/attendance/timesheet?start_date=2026-12-01&end_date=2026-12-04",
            headers=self.headers
        )
        self.assertEqual(ts_res.status_code, 200)
        emp_row = ts_res.get_json()["employees"][0]
        rec_by_date = {r["date"]: r for r in emp_row["dailyRecords"]}

        self.assertEqual(rec_by_date["2026-12-01"]["code"], "K")
        self.assertEqual(rec_by_date["2026-12-01"]["lateMinutes"], 25)
        self.assertEqual(rec_by_date["2026-12-02"]["code"], "V")
        self.assertEqual(rec_by_date["2026-12-03"]["code"], "T")

    def test_03_penalties_documents_and_dashboard_summary(self):
        self.client.post("/api/users", headers=self.headers, json={
            "employee_no": "999",
            "name": "Sardorbek Usmonov",
            "department": "Savdo",
            "salary": 10000000
        })

        pen = self.client.post("/api/penalties", headers=self.headers, json={
            "employeeId": "999",
            "reason": "Kechikish",
            "amount": 100000,
            "status": "deducted"
        })
        self.assertEqual(pen.status_code, 200)
        pen_id = pen.get_json()["penalty"]["id"]

        doc = self.client.post(
            "/api/documents",
            headers=self.headers,
            data={
                "employeeId": "999",
                "type": "Shartnoma.pdf",
                "category": "Mehnat shartnomasi",
                "file": (io.BytesIO(b"%PDF-1.4 test"), "shartnoma.pdf")
            },
            content_type="multipart/form-data"
        )
        self.assertEqual(doc.status_code, 200)
        doc_data = doc.get_json()["document"]
        self.assertTrue(doc_data["filePath"].startswith("/static/uploads/docs/"))

        dash = self.client.get("/api/dashboard/summary", headers=self.headers)
        self.assertEqual(dash.status_code, 200)
        s = dash.get_json()["summary"]
        self.assertEqual(s["totalEmployees"], 1)
        self.assertEqual(s["deductedPenalties"], 100000)

        # Clean up uploaded doc file & penalty
        self.assertEqual(self.client.delete(f"/api/documents/{doc_data['id']}", headers=self.headers).status_code, 200)
        self.assertEqual(self.client.delete(f"/api/penalties/{pen_id}", headers=self.headers).status_code, 200)


if __name__ == "__main__":
    unittest.main(verbosity=2)
