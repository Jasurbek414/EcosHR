import requests
from requests.auth import HTTPDigestAuth
import json
import os
from dotenv import load_dotenv

load_dotenv()

class HikvisionDevice:
    """
    Hikvision Face ID qurilmasini to'liq boshqarish uchun sinf.
    ISAPI protokoli orqali HTTP Digest Auth ishlatadi.
    """

    def __init__(self):
        self.ip       = os.getenv("DEVICE_IP", "192.168.1.64")
        self.username = os.getenv("DEVICE_USERNAME", "admin")
        self.password = os.getenv("DEVICE_PASSWORD", "")
        self.base_url = f"http://{self.ip}"
        self.auth     = HTTPDigestAuth(self.username, self.password)
        self.timeout  = 10

    def _get(self, path):
        """GET so'rov yuborish"""
        try:
            url = f"{self.base_url}{path}"
            r = requests.get(url, auth=self.auth, timeout=self.timeout)
            r.raise_for_status()
            return {"success": True, "data": r.json()}
        except requests.exceptions.ConnectionError:
            return {"success": False, "error": "Qurilmaga ulanib bo'lmadi. IP manzilni tekshiring."}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _post(self, path, payload):
        """POST so'rov yuborish"""
        try:
            url = f"{self.base_url}{path}"
            r = requests.post(
                url, auth=self.auth,
                data=json.dumps(payload),
                headers={"Content-Type": "application/json"},
                timeout=self.timeout
            )
            r.raise_for_status()
            return {"success": True, "data": r.json()}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _put(self, path, payload):
        """PUT so'rov yuborish"""
        try:
            url = f"{self.base_url}{path}"
            r = requests.put(
                url, auth=self.auth,
                data=json.dumps(payload),
                headers={"Content-Type": "application/json"},
                timeout=self.timeout
            )
            r.raise_for_status()
            return {"success": True, "data": r.json()}
        except Exception as e:
            return {"success": False, "error": str(e)}

    # ─────────────────────────────────────────
    # ULANISH TEKSHIRUVI
    # ─────────────────────────────────────────
    def ping(self):
        """Qurilma bilan ulanishni tekshirish"""
        return self._get("/ISAPI/System/deviceInfo?format=json")

    def get_device_info(self):
        """Qurilma haqida to'liq ma'lumot olish"""
        return self._get("/ISAPI/System/deviceInfo?format=json")

    def get_capabilities(self):
        """Qurilma imkoniyatlarini tekshirish"""
        return self._get("/ISAPI/AccessControl/capabilities?format=json")

    # ─────────────────────────────────────────
    # FOYDALANUVCHI BOSHQARUVI (CRUD)
    # ─────────────────────────────────────────
    def get_all_users(self, page=0, max_results=30):
        """Barcha foydalanuvchilarni olish (sahifalash bilan)"""
        payload = {
            "UserInfoSearchCond": {
                "searchID": "1",
                "searchResultPosition": page * max_results,
                "maxResults": max_results
            }
        }
        return self._post("/ISAPI/AccessControl/UserInfo/Search?format=json", payload)

    def add_user(self, employee_no, name, begin_time="2024-01-01T00:00:00",
                 end_time="2037-12-31T23:59:59", user_type="normal"):
        """Yangi foydalanuvchi qo'shish"""
        payload = {
            "UserInfo": {
                "employeeNo": str(employee_no),
                "name": name,
                "userType": user_type,
                "Valid": {
                    "enable": True,
                    "beginTime": begin_time,
                    "endTime": end_time,
                    "timeType": "local"
                },
                "doorRight": "1",
                "RightPlan": [{"doorNo": 1, "planTemplateNo": "1"}],
                "numOfFace": 1
            }
        }
        return self._post("/ISAPI/AccessControl/UserInfo/Record?format=json", payload)

    def update_user(self, employee_no, name=None, end_time=None):
        """Foydalanuvchini tahrirlash"""
        payload = {
            "UserInfo": {
                "employeeNo": str(employee_no),
            }
        }
        if name:
            payload["UserInfo"]["name"] = name
        if end_time:
            payload["UserInfo"]["Valid"] = {
                "enable": True,
                "endTime": end_time,
                "timeType": "local"
            }
        return self._put("/ISAPI/AccessControl/UserInfo/Modify?format=json", payload)

    def delete_user(self, employee_no):
        """Foydalanuvchini o'chirish"""
        payload = {
            "UserInfoDelCond": {
                "employeeNoList": [{"employeeNo": str(employee_no)}]
            }
        }
        return self._put("/ISAPI/AccessControl/UserInfo/Delete?format=json", payload)

    # ─────────────────────────────────────────
    # YUZ MA'LUMOTLARI (FACE BIOMETRIC)
    # ─────────────────────────────────────────
    def upload_face(self, employee_no, image_path):
        """Foydalanuvchi yuzini qurilmaga yuklash (multipart/form-data)"""
        try:
            url = f"{self.base_url}/ISAPI/Intelligent/FDLib/FDSetUp?format=json"
            metadata = {
                "faceLibType": "blackFD",
                "FDID": "1",
                "FPID": str(employee_no)
            }
            with open(image_path, "rb") as img_file:
                files = {
                    "FaceDataRecord": (None, json.dumps(metadata), "application/json"),
                    "img": (f"{employee_no}.jpg", img_file, "image/jpeg")
                }
                r = requests.post(url, auth=self.auth, files=files, timeout=15)
                r.raise_for_status()
                return {"success": True, "data": r.json()}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def delete_face(self, employee_no):
        """Foydalanuvchi yuzini o'chirish"""
        payload = {
            "FPID": str(employee_no),
            "FDID": "1",
            "faceLibType": "blackFD"
        }
        return self._put("/ISAPI/Intelligent/FDLib/FDSetUp/Delete?format=json", payload)

    # ─────────────────────────────────────────
    # KIRISH LOGLARI
    # ─────────────────────────────────────────
    def get_access_logs(self, start_time, end_time, max_results=50):
        """Kirish/chiqish loglarini olish"""
        payload = {
            "AcsEventCond": {
                "searchID": "1",
                "searchResultPosition": 0,
                "maxResults": max_results,
                "major": 5,
                "minor": 75,
                "startTime": start_time,    # "2024-01-01T00:00:00+05:00"
                "endTime": end_time,
            }
        }
        return self._post("/ISAPI/AcsEvent?format=json", payload)

    # ─────────────────────────────────────────
    # ESHIK BOSHQARUVI
    # ─────────────────────────────────────────
    def open_door(self, door_no=1):
        """Eshikni ochish"""
        payload = {
            "RemoteControlDoor": {
                "doorNo": door_no,
                "controlType": "open"
            }
        }
        return self._put("/ISAPI/AccessControl/RemoteControl/door/1?format=json", payload)

    def close_door(self, door_no=1):
        """Eshikni yopish"""
        payload = {
            "RemoteControlDoor": {
                "doorNo": door_no,
                "controlType": "close"
            }
        }
        return self._put("/ISAPI/AccessControl/RemoteControl/door/1?format=json", payload)

    def lock_door(self, door_no=1):
        """Eshikni qulflash"""
        payload = {
            "RemoteControlDoor": {
                "doorNo": door_no,
                "controlType": "alwaysClose"
            }
        }
        return self._put("/ISAPI/AccessControl/RemoteControl/door/1?format=json", payload)

    # ─────────────────────────────────────────
    # QURILMA SOZLAMALARI
    # ─────────────────────────────────────────
    def reboot_device(self):
        """Qurilmani qayta ishga tushirish"""
        return self._put("/ISAPI/System/reboot", {})

    def get_network_config(self):
        """Tarmoq sozlamalarini olish"""
        return self._get("/ISAPI/System/Network/Interfaces?format=json")

    def set_time(self, datetime_str):
        """Qurilma vaqtini sozlash"""
        payload = {
            "Time": {
                "localTime": datetime_str,   # "2024-10-29T13:00:00+05:00"
                "timeMode": "manual"
            }
        }
        return self._put("/ISAPI/System/time?format=json", payload)
