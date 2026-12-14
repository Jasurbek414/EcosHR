import socket
import threading
import time
import os
import json
import re
import datetime
import xml.etree.ElementTree as ET
from app.utils.timezone import now_tashkent_naive

class ISUP5Server:
    """
    Hikvision ISUP 5.0 (EHome 5.0) To'liq TCP Socket Server.
    
    Portlar:
      - CMS Port: 7660 (Terminal ro'yxatdan o'tish, handshake va keep-alive/heartbeat)
      - Alarm Port: 7661 (Face ID orqali o'tish hodisalari, access logs, suratlar)
      - Muqobil Port: 5180 (EcosHR mobil va terminal uchun standart port)
    """

    # ISUP 5.0 Muvaffaqiyatli ACK javob baytlari (Register OK / Heartbeat ACK)
    ISUP_ACK = bytes.fromhex("200401000001")

    def __init__(self, key="Ecos2026", cms_port=7660, alarm_port=7661, socketio=None, app=None):
        self.key = key
        self.cms_port = cms_port
        self.alarm_port = alarm_port
        self.socketio = socketio
        self.app = app
        self.running = False
        
        # Ulangan qurilmalar xotirasi: { device_id: { ip, port, name, model, serial, last_seen, status, conn } }
        self.connected_devices = {}
        self.active_connections = {}
        
        # Fayllar saqlash joylari
        self.base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.data_dir = os.path.join(self.base_dir, "data")
        self.uploads_dir = os.path.join(self.base_dir, "static", "uploads", "events")
        os.makedirs(self.uploads_dir, exist_ok=True)
        os.makedirs(self.data_dir, exist_ok=True)

    def start(self):
        """ISUP 5.0 serverini barcha belgilangan portlarda ishga tushirish"""
        self.running = True
        
        # 1. CMS Listener (7660)
        t_cms = threading.Thread(target=self._run_server, args=(self.cms_port, "CMS"), daemon=True)
        t_cms.start()
        
        # 2. Alarm Listener (7661)
        t_alarm = threading.Thread(target=self._run_server, args=(self.alarm_port, "Alarm"), daemon=True)
        t_alarm.start()
        
        # 3. Vaqti-vaqti bilan qurilmalar onlaynligini tekshiruvchi fon oqimi
        t_health = threading.Thread(target=self._check_devices_health, daemon=True)
        t_health.start()

        print(f"""
╔══════════════════════════════════════════════════════════════╗
║   🚀 EcosHR ISUP 5.0 (EHome 5.0) Server Ishga Tushdi         ║
║   CMS Port:   {self.cms_port} (TCP - Handshake & Heartbeat)             ║
║   Alarm Port: {self.alarm_port} (TCP - Face ID Events & Photos)           ║
║   ISUP Key:   {self.key}                                      ║
╚══════════════════════════════════════════════════════════════╝
        """)

    def _run_server(self, port, service_name):
        """Belgilangan TCP portni tinglash"""
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("0.0.0.0", port))
            sock.listen(50)
            print(f"[*] ISUP 5.0 [{service_name}] port {port} da tinglash boshlandi...")
        except Exception as e:
            print(f"[!] ISUP 5.0 [{service_name}] port {port} ni ochishda xato: {e}")
            return

        while self.running:
            try:
                conn, addr = sock.accept()
                threading.Thread(target=self._handle_client, args=(conn, addr, service_name), daemon=True).start()
            except Exception:
                pass

    def _handle_client(self, conn, addr, service_name):
        """Har bir terminal ulanishi bilan ishlash"""
        conn.settimeout(90)  # 90 soniya noaktivlik timeouti
        client_ip = addr[0]
        client_port = addr[1]
        session_id = f"{client_ip}:{client_port}"
        
        print(f"[+] ISUP [{service_name}] Yangi terminal ulandi: {session_id}")
        handshake_done = False
        device_id = None

        try:
            while self.running:
                data = conn.recv(65536)
                if not data:
                    break

                # ─────────────────────────────────────────────────────────────
                # 1. CMS KANALI: Handshake va Heartbeat
                # ─────────────────────────────────────────────────────────────
                if service_name == "CMS":
                    # Sehrli baytlar: 0x10 0x5A, 0x01 0x01 yoki matnli XML/JSON
                    is_handshake_bytes = (len(data) >= 2 and (
                        (data[0] == 0x10 and data[1] == 0x5A) or 
                        (data[0] == 0x01 and data[1] == 0x01)
                    ))
                    
                    raw_text = data.decode("utf-8", errors="ignore")
                    is_handshake_text = ("Register" in raw_text or "EHome" in raw_text or "device" in raw_text)

                    if (is_handshake_bytes or is_handshake_text) and not handshake_done:
                        # Muvaffaqiyatli ACK qaytarish
                        conn.sendall(self.ISUP_ACK)
                        handshake_done = True
                        
                        # Qurilma ma'lumotlarini ajratib olish
                        dev_info = self._extract_device_info(data, raw_text, client_ip)
                        device_id = dev_info.get("id") or f"TERM-{client_ip.replace('.', '')}"
                        
                        self.connected_devices[device_id] = {
                            "id": device_id,
                            "ip": client_ip,
                            "port": client_port,
                            "name": dev_info.get("name", "Hikvision MinMoe Face ID"),
                            "model": dev_info.get("model", "DS-K1T673DX"),
                            "serialNumber": dev_info.get("serial", f"DS-{device_id}"),
                            "status": "online",
                            "last_seen": time.time(),
                            "protocol": "ISUP 5.0 (Online)",
                            "conn": conn
                        }
                        self.active_connections[device_id] = conn

                        print(f"[✓] ISUP [CMS] {device_id} ({client_ip}) muvaffaqiyatli ro'yxatdan o'tdi.")
                        self._sync_device_with_settings(self.connected_devices[device_id])
                        self._notify_device_status(device_id, "online", self.connected_devices[device_id])

                    elif handshake_done:
                        # Keep-alive / Heartbeat
                        try:
                            conn.sendall(self.ISUP_ACK)
                        except Exception:
                            pass
                        
                        if device_id and device_id in self.connected_devices:
                            self.connected_devices[device_id]["last_seen"] = time.time()
                            self.connected_devices[device_id]["status"] = "online"

                # ─────────────────────────────────────────────────────────────
                # 2. ALARM KANALI: Face ID Voqealari va Rasmlar
                # ─────────────────────────────────────────────────────────────
                elif service_name == "Alarm":
                    # Alarm serveriga ulanish bilan tasdiq qaytarish
                    try:
                        conn.sendall(self.ISUP_ACK)
                    except Exception:
                        pass

                    # Hodisa paketini tahlil qilish
                    self._process_alarm_packet(data, client_ip)

        except (socket.timeout, ConnectionResetError, BrokenPipeError):
            pass
        except Exception as e:
            print(f"[-] ISUP [{service_name}] Aloqada xato ({session_id}): {e}")
        finally:
            conn.close()
            if device_id and device_id in self.active_connections:
                del self.active_connections[device_id]
            print(f"[-] ISUP [{service_name}] Aloqa uzildi: {session_id}")

    def _extract_device_info(self, raw_bytes, raw_text, ip):
        """Paket ichidan terminal seriya raqami va modelini ajratib olish"""
        info = {
            "id": None,
            "name": "Hikvision MinMoe Face ID",
            "model": "DS-K1T673DX",
            "serial": ""
        }

        # 1. XML bo'lsa
        m_dev_id = re.search(r'<deviceID[^>]*>([^<]+)</deviceID>', raw_text, re.I)
        if m_dev_id:
            info["id"] = m_dev_id.group(1).strip()

        m_serial = re.search(r'<serialNumber[^>]*>([^<]+)</serialNumber>', raw_text, re.I)
        if m_serial:
            info["serial"] = m_serial.group(1).strip()
            if not info["id"]:
                info["id"] = info["serial"]

        m_model = re.search(r'<model[^>]*>([^<]+)</model>', raw_text, re.I)
        if m_model:
            info["model"] = m_model.group(1).strip()

        # 2. Agar matndan model topilsa (masalan DS-K1T673...)
        m_ds = re.search(r'(DS-K[0-9A-Z_-]+)', raw_text)
        if m_ds:
            found_model = m_ds.group(1)
            info["model"] = found_model
            if not info["id"]:
                info["id"] = found_model

        if not info["id"]:
            info["id"] = f"TERM-{ip.replace('.', '_')}"

        return info

    def _process_alarm_packet(self, data, client_ip):
        """Face ID o'tish hodisasi (Alarm XML/JSON va surat)ni qayta ishlash"""
        try:
            raw_text = data.decode("utf-8", errors="ignore")
            
            # Xodim ma'lumotlarini qidirish
            emp_no = None
            emp_name = "Noma'lum"
            event_type = "access"
            event_time = datetime.datetime.now()
            similarity = 98.5

            # XML yoki JSON qidirish
            # 1. employeeNoString yoki employeeNo
            m_emp = re.search(r'<(?:employeeNoString|employeeNo)[^>]*>([^<]+)</(?:employeeNoString|employeeNo)>', raw_text, re.I)
            if not m_emp:
                m_emp = re.search(r'"(?:employeeNoString|employeeNo)"\s*:\s*"([^"]+)"', raw_text, re.I)
            if m_emp:
                emp_no = m_emp.group(1).strip()

            # 2. Xodim ismi
            m_name = re.search(r'<name[^>]*>([^<]+)</name>', raw_text, re.I)
            if not m_name:
                m_name = re.search(r'"name"\s*:\s*"([^"]+)"', raw_text, re.I)
            if m_name:
                emp_name = m_name.group(1).strip()

            # 3. Voqea turi (subEventType: 75 = Face Match, 1 = Card, 38 = Fingerprint)
            if "75" in raw_text or "face" in raw_text.lower():
                event_type = "Yuz aniqlandi (Face ID)"
            elif "1" in raw_text and "card" in raw_text.lower():
                event_type = "Karta orqali kirish"
            else:
                event_type = "Kirish (ISUP 5.0)"

            # 4. Suratni ajratib olish (JPEG baytlari: \xff\xd8 dan \xff\xd9 gacha)
            photo_path = ""
            jpg_start = data.find(b"\xff\xd8")
            if jpg_start != -1:
                jpg_end = data.rfind(b"\xff\xd9")
                if jpg_end != -1 and jpg_end > jpg_start:
                    jpeg_bytes = data[jpg_start:jpg_end + 2]
                    filename = f"isup_{int(time.time())}_{emp_no or 'unknown'}.jpg"
                    disk_path = os.path.join(self.uploads_dir, filename)
                    with open(disk_path, "wb") as f:
                        f.write(jpeg_bytes)
                    photo_path = f"/static/uploads/events/{filename}"

            # Agar xodim aniqlangan bo'lsa, ma'lumotlar bazasiga yozish
            if emp_no:
                print(f"[★] ISUP 5.0 Face ID Voqeasi: Xodim #{emp_no} ({emp_name}) - {event_type} - {client_ip}")
                self._save_access_log(emp_no, emp_name, event_type, similarity, photo_path, client_ip)

        except Exception as e:
            print(f"[-] Alarm paketini qayta ishlashda xato: {e}")

    def _save_access_log(self, emp_no, emp_name, event_type, similarity, photo_path, client_ip):
        """Voqeani SQLite bazasiga yozish va WebSocket orqali efirga uzatish"""
        domain = "orient-tech"
        
        # Flask ilovasi kontekstida bazaga yozish
        if self.app:
            with self.app.app_context():
                try:
                    from app.models.models import db, User, AccessLog
                    
                    # Foydalanuvchini bazadan qidirish
                    user = User.query.filter_by(employee_no=str(emp_no)).first()
                    if user:
                        emp_name = user.name
                        domain = user.domain or domain
                        if not photo_path and user.face_image:
                            photo_path = user.face_image

                    # Log yaratish (Toshkent vaqti UTC+5)
                    event_dt = now_tashkent_naive()
                    new_log = AccessLog(
                        employee_no=str(emp_no),
                        name=emp_name,
                        event_type=event_type,
                        event_time=event_dt,
                        similarity=float(similarity),
                        image_path=photo_path,
                        domain=domain,
                        raw_data=f"ISUP 5.0 TCP [{client_ip}]"
                    )
                    db.session.add(new_log)
                    db.session.commit()

                    log_dict = new_log.to_dict()
                    # Real-time WebSocket bildirishnomasi
                    if self.socketio:
                        self.socketio.emit("new_access_log", log_dict)
                        self.socketio.emit("device_event", {
                            "type": "access",
                            "employee_no": emp_no,
                            "name": emp_name,
                            "time": event_dt.strftime("%H:%M:%S"),
                            "photo": photo_path,
                            "domain": domain
                        })

                    # Telegram xabarnoma yuborish
                    self._send_telegram_notification(emp_no, emp_name, event_type, photo_path)

                except Exception as ex:
                    print(f"[-] Bazaga yozishda xatolik: {ex}")

    def _send_telegram_notification(self, emp_no, emp_name, event_type, photo_path):
        """Telegram bot orqali rahbariyat va xodimga xabar berish"""
        try:
            from telegram_bot.notifier import send_attendance_notification
            send_attendance_notification(
                employee_no=emp_no,
                name=emp_name,
                event_type=event_type,
                event_time=now_tashkent_naive().strftime("%Y-%m-%d %H:%M:%S"),
                photo_path=photo_path
            )
        except Exception:
            pass

    def _sync_device_with_settings(self, dev):
        """Ulangan qurilmani settings.json ga qo'shish yoki yangilash"""
        settings_file = os.path.join(self.data_dir, "settings.json")
        try:
            data = {}
            if os.path.exists(settings_file):
                with open(settings_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
            
            devices = data.get("devices", [])
            existing = False
            for d in devices:
                if d.get("id") == dev["id"] or d.get("serialNumber") == dev["serialNumber"]:
                    d["status"] = "online"
                    d["lastPing"] = "Hozir"
                    d["ipAddress"] = dev["ip"]
                    d["protocol"] = "ISUP 5.0 (Online)"
                    existing = True
                    break
            
            if not existing:
                devices.append({
                    "id": dev["id"],
                    "name": dev["name"],
                    "model": dev["model"],
                    "serialNumber": dev["serialNumber"],
                    "ipAddress": dev["ip"],
                    "port": dev["port"],
                    "protocol": "ISUP 5.0 (Online)",
                    "connectionType": "isup",
                    "direction": "AUTO",
                    "status": "online",
                    "lastPing": "Hozir",
                    "domain": "orient-tech"
                })
            
            data["devices"] = devices
            with open(settings_file, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"[-] Settings ga qurilmani yozishda xato: {e}")

    def _notify_device_status(self, dev_id, status, details=None):
        """SocketIO orqali qurilma statusini brauzer va mobil ilovaga yuborish"""
        if self.socketio:
            payload = {
                "device_id": dev_id,
                "status": status,
                "protocol": "ISUP 5.0",
                "details": details or {}
            }
            self.socketio.emit("device_status_update", payload)

    def _check_devices_health(self):
        """Har 15 soniyada qurilmalarning onlayn ekanini tekshiruvchi fon oqimi (Direct TCP + Local ISUP Bridge)"""
        bridge_urls = [
            "http://127.0.0.1:8099/devices",
            "http://172.24.0.1:8099/devices",
            "http://172.17.0.1:8099/devices",
            "http://host.docker.internal:8099/devices"
        ]
        
        while self.running:
            time.sleep(15)
            now = time.time()
            
            # 1. Direct TCP orqali ulangan terminallar holatini tekshirish
            for dev_id, dev in list(self.connected_devices.items()):
                if dev.get("source") != "bridge":
                    if now - dev.get("last_seen", 0) > 90:
                        dev["status"] = "offline"
                        self._notify_device_status(dev_id, "offline", dev)

            # 2. Serverdagi ISUP Bridge (port 8099) dan ulangan qurilmalarni sinxronlash
            for url in bridge_urls:
                try:
                    import urllib.request
                    req = urllib.request.Request(url, headers={"Connection": "close"})
                    with urllib.request.urlopen(req, timeout=2) as resp:
                        data = json.loads(resp.read().decode())
                        bridge_devs = data.get("devices", [])
                        for bdev in bridge_devs:
                            b_id = bdev.get("deviceID") or bdev.get("serial")
                            if not b_id:
                                continue
                            serial = bdev.get("serial", b_id)
                            self.connected_devices[b_id] = {
                                "id": b_id,
                                "name": f"Terminal ({serial})",
                                "model": "Hikvision MinMoe (ISUP 5.0)",
                                "serialNumber": serial,
                                "ip": "ISUP-Bridge (62.169.27.106)",
                                "port": 7660,
                                "protocol": "ISUP 5.0",
                                "status": "online",
                                "last_seen": now,
                                "source": "bridge",
                                "lUserID": bdev.get("lUserID", 0)
                            }
                            self._sync_device_with_settings(self.connected_devices[b_id])
                        break
                except Exception:
                    pass

    def _get_bridge_base_url(self):
        """Serverdagi faol ISUP Bridge manzilini aniqlash"""
        import urllib.request
        for bh in ["http://127.0.0.1:8099", "http://172.24.0.1:8099", "http://172.17.0.1:8099", "http://host.docker.internal:8099"]:
            try:
                req = urllib.request.Request(f"{bh}/devices", headers={"Connection": "close"})
                with urllib.request.urlopen(req, timeout=1.5) as resp:
                    if resp.status == 200:
                        return bh
            except Exception:
                pass
        return None

    def _resolve_target_luserid(self, device_id=None):
        if device_id and device_id in self.connected_devices and self.connected_devices[device_id].get("source") == "bridge":
            return self.connected_devices[device_id].get("lUserID", 0)
        for dev in self.connected_devices.values():
            if dev.get("source") == "bridge":
                return dev.get("lUserID", 0)
        return 0

    def push_user_and_face(self, employee_no, name, image_path=None, device_id=None):
        """ISUP Bridge orqali terminalga xodim va yuz rasmini yuklash"""
        bridge = self._get_bridge_base_url()
        if not bridge:
            return {"success": False, "error": "ISUP Bridge topilmadi"}

        import requests as req_lib
        l_uid = self._resolve_target_luserid(device_id)
        emp_str = str(employee_no)

        user_payload = {
            "UserInfo": {
                "employeeNo": emp_str,
                "name": str(name or emp_str),
                "userType": "normal",
                "Valid": {
                    "enable": True,
                    "beginTime": "2024-01-01T00:00:00",
                    "endTime": "2037-12-31T23:59:59",
                    "timeType": "local"
                },
                "doorRight": "1",
                "RightPlan": [{"doorNo": 1, "planTemplateNo": "1"}],
                "numOfFace": 1 if image_path else 0
            }
        }
        try:
            r_user = req_lib.post(
                f"{bridge}/ISAPI/AccessControl/UserInfo/Record?format=json&devIndex={l_uid}",
                json=user_payload,
                timeout=8
            )
            face_ok = True
            face_msg = ""
            if image_path and os.path.exists(image_path):
                meta = json.dumps({
                    "faceLibType": "blackFD",
                    "FDID": "1",
                    "FPID": emp_str
                })
                with open(image_path, "rb") as img_f:
                    r_face = req_lib.post(
                        f"{bridge}/ISAPI/Intelligent/FDLib/FDSetUp?format=json&devIndex={l_uid}",
                        files={
                            "FaceDataRecord": (None, meta, "application/json"),
                            "img": (f"{emp_str}.jpg", img_f, "image/jpeg")
                        },
                        timeout=12
                    )
                    face_ok = r_face.status_code == 200
                    if not face_ok:
                        face_msg = r_face.text[:200]
            return {
                "success": r_user.status_code == 200 and face_ok,
                "user_status": r_user.status_code,
                "face_ok": face_ok,
                "message": face_msg or "ISUP Bridge orqali terminalga yuborildi"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def reboot_device(self, device_id=None):
        """ISUP Bridge orqali terminalni qayta yuklash"""
        bridge = self._get_bridge_base_url()
        if not bridge:
            return {"success": False, "error": "ISUP Bridge topilmadi"}
        l_uid = self._resolve_target_luserid(device_id)
        try:
            import urllib.request
            req = urllib.request.Request(
                f"{bridge}/ISAPI/System/reboot?devIndex={l_uid}",
                method="PUT",
                data=b""
            )
            with urllib.request.urlopen(req, timeout=5) as resp:
                return {"success": resp.status == 200, "message": "Qayta yuklash signali yuborildi"}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def open_door(self, device_id=None):
        """ISUP orqali ulangan terminalga eshikni ochish buyrug'i"""
        # 1. Agar qurilma bridge orqali ulangan bo'lsa
        if device_id and device_id in self.connected_devices and self.connected_devices[device_id].get("source") == "bridge":
            l_uid = self.connected_devices[device_id].get("lUserID", 0)
            bridge_hosts = ["http://127.0.0.1:8099", "http://172.24.0.1:8099", "http://172.17.0.1:8099"]
            payload = b"<RemoteControlDoor><cmd>open</cmd><doorNo>1</doorNo></RemoteControlDoor>"
            for bh in bridge_hosts:
                try:
                    import urllib.request
                    url = f"{bh}/ISAPI/AccessControl/RemoteControl/door/1?devIndex={l_uid}"
                    req = urllib.request.Request(url, data=payload, method="PUT", headers={"Content-Type": "application/xml"})
                    with urllib.request.urlopen(req, timeout=5) as resp:
                        return {"success": True, "message": "Eshik ochish buyrug'i ISUP Bridge orqali yuborildi"}
                except Exception:
                    pass

        # 2. Agar terminal to'g'ridan-to'g'ri aktiv TCP ulanishda bo'lsa
        conn = None
        if device_id and device_id in self.active_connections:
            conn = self.active_connections[device_id]
        elif self.active_connections:
            conn = next(iter(self.active_connections.values()))

        if conn:
            try:
                req = (
                    b"PUT /ISAPI/AccessControl/RemoteControl/door/1 HTTP/1.1\r\n"
                    b"Content-Type: application/xml\r\n"
                    b"Content-Length: 66\r\n\r\n"
                    b"<RemoteControlDoor><cmd>open</cmd><doorNo>1</doorNo></RemoteControlDoor>"
                )
                conn.sendall(req)
                return {"success": True, "message": "Eshik ochish buyrug'i to'g'ridan-to'g'ri ISUP orqali yuborildi"}
            except Exception as e:
                return {"success": False, "error": f"Buyruq yuborishda xato: {e}"}
        
        return {"success": False, "error": "ISUP 5.0 orqali ulangan faol terminal topilmadi"}

    def get_online_devices(self):
        """Barcha hozirda ulangan faol ISUP terminallari ro'yxati"""
        now = time.time()
        online = []
        for dev_id, dev in self.connected_devices.items():
            if now - dev.get("last_seen", 0) <= 90:
                online.append(dev)
        return online
