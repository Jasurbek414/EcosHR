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
      - CMS Port: 7670 (EcosHR mustaqil port — ro'yxatdan o'tish, handshake va keep-alive/heartbeat)
      - Alarm Port: 7671 (EcosHR mustaqil port — Face ID orqali o'tish hodisalari, access logs, suratlar)
      - Muqobil Port: 5180 (EcosHR mobil va terminal uchun standart port)
    """

    # ISUP 5.0 Muvaffaqiyatli ACK javob baytlari (Register OK / Heartbeat ACK)
    ISUP_ACK = bytes.fromhex("200401000001")

    def __init__(self, key="Ecos2026", cms_port=None, alarm_port=None, socketio=None, app=None):
        self.key = key
        self.cms_port = int(cms_port if cms_port is not None else os.getenv("ISUP_CMS_PORT", 7670))
        self.alarm_port = int(alarm_port if alarm_port is not None else os.getenv("ISUP_ALARM_PORT", 7671))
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
        """EcosHR mustaqil ISUP 5.0 serverini ishga tushirish"""
        self.running = True
        external_bridge = os.getenv("EXTERNAL_ISUP_BRIDGE", "false").lower() == "true"

        if not external_bridge:
            # 1. CMS TCP Listener (default 7670)
            t_cms = threading.Thread(target=self._run_server, args=(self.cms_port, "CMS"), daemon=True)
            t_cms.start()

            # 1b. CMS UDP Listener (ba'zi Hikvision ISUP firmware UDP orqali ulanadi)
            t_cms_udp = threading.Thread(target=self._run_udp_cms_server, args=(self.cms_port,), daemon=True)
            t_cms_udp.start()

            # 2. Alarm TCP Listener (default 7671)
            t_alarm = threading.Thread(target=self._run_server, args=(self.alarm_port, "Alarm"), daemon=True)
            t_alarm.start()
        else:
            print(f"[*] EcosHR ISUP 5.0 tashqi SDK konteyneriga bog'landi: {os.getenv('ISUP_BRIDGE_URL', 'http://hr-isup:8109')}")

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

    def _run_udp_cms_server(self, port):
        """Hikvision ISUP 5.0 UDP CMS paketlarini qabul qilish"""
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        sock.settimeout(2.0)
        try:
            sock.bind(("0.0.0.0", port))
            print(f"[*] ISUP 5.0 [CMS-UDP] port {port} da tinglash boshlandi...")
        except Exception as e:
            print(f"[!] ISUP 5.0 [CMS-UDP] port {port} ni ochishda xato: {e}")
            return

        while self.running:
            try:
                data, addr = sock.recvfrom(65536)
                if not data:
                    continue
                sock.sendto(self.ISUP_ACK, addr)
                raw_text = data.decode("utf-8", errors="ignore")
                client_ip, client_port = addr[0], addr[1]
                dev_info = self._extract_device_info(data, raw_text, client_ip)
                device_id = dev_info.get("id") or f"TERM-{client_ip.replace('.', '')}"
                owner_domain, _ = self._find_device_owner(device_id, dev_info.get("serial"))
                self.connected_devices[device_id] = {
                    "id": device_id,
                    "ip": client_ip,
                    "port": client_port,
                    "name": dev_info.get("name", "Hikvision MinMoe Face ID"),
                    "model": dev_info.get("model", "DS-K1T673DX"),
                    "serialNumber": dev_info.get("serial", f"DS-{device_id}"),
                    "status": "online",
                    "last_seen": time.time(),
                    "protocol": "ISUP 5.0 (UDP Online)",
                    "domain": owner_domain,
                }
                if owner_domain:
                    self._sync_device_with_settings(self.connected_devices[device_id])
                    self._notify_device_status(device_id, "online", self.connected_devices[device_id], domain=owner_domain)
            except socket.timeout:
                continue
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

                        owner_domain, _ = self._find_device_owner(device_id, dev_info.get("serial"))
                        self.connected_devices[device_id]["domain"] = owner_domain

                        if owner_domain:
                            print(f"[✓] ISUP [CMS] {device_id} ({client_ip}) -> kompaniya '{owner_domain}' ro'yxatdan o'tdi.")
                            self._sync_device_with_settings(self.connected_devices[device_id])
                            self._notify_device_status(device_id, "online", self.connected_devices[device_id], domain=owner_domain)
                        else:
                            print(f"[!] ISUP [CMS] {device_id} ({client_ip}) ulandi, lekin birorta kompaniyaga biriktirilmagan (izolyatsiya)")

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
                    self._process_alarm_packet(data, client_ip, device_id=device_id)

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

    def _process_alarm_packet(self, data, client_ip, device_id=None):
        """Face ID o'tish hodisasi (Alarm XML/JSON va surat)ni qayta ishlash"""
        try:
            raw_text = data.decode("utf-8", errors="ignore")
            
            # Xodim ma'lumotlarini qidirish
            emp_no = None
            emp_name = "Noma'lum"
            event_type = "access"
            event_time = datetime.datetime.now()
            similarity = 98.5
            dev_serial = None

            m_ser = re.search(r'<(?:serialNo|serialNumber|deviceID)[^>]*>([^<]+)</(?:serialNo|serialNumber|deviceID)>', raw_text, re.I)
            if not m_ser:
                m_ser = re.search(r'"(?:serialNo|serialNumber|deviceID|deviceSerial)"\s*:\s*"([^"]+)"', raw_text, re.I)
            if m_ser:
                dev_serial = m_ser.group(1).strip()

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

            # Agar xodim aniqlangan bo'lsa, faqat egasi aniqlangan kompaniya bazasiga yozish
            if emp_no:
                print(f"[★] ISUP 5.0 Face ID Voqeasi: Xodim #{emp_no} ({emp_name}) - {event_type} - {client_ip} dev={device_id or dev_serial}")
                self._save_access_log(
                    emp_no, emp_name, event_type, similarity, photo_path, client_ip,
                    device_id=device_id, dev_serial=dev_serial
                )

        except Exception as e:
            print(f"[-] Alarm paketini qayta ishlashda xato: {e}")

    def _load_registered_devices(self):
        settings_file = os.path.join(self.data_dir, "settings.json")
        if not os.path.exists(settings_file):
            return []
        try:
            with open(settings_file, "r", encoding="utf-8") as f:
                data = json.load(f)
            return data.get("devices") or []
        except Exception:
            return []

    def _find_device_owner(self, device_id=None, serial=None):
        """Terminal ID yoki seriya raqami bo'yicha faqat ro'yxatdan o'tgan kompaniya domenini topish."""
        candidates = set()
        if device_id:
            candidates.add(str(device_id).strip().lower())
        if serial:
            candidates.add(str(serial).strip().lower())
        if not candidates:
            return None, None

        for d in self._load_registered_devices():
            d_id = str(d.get("id") or "").strip().lower()
            d_ser = str(d.get("serialNumber") or "").strip().lower()
            d_dev_id = str(d.get("deviceId") or "").strip().lower()
            if (d_id and d_id in candidates) or (d_ser and d_ser in candidates) or (d_dev_id and d_dev_id in candidates):
                owner = str(d.get("domain") or "orient-tech").strip().lower()
                return owner, d
        return None, None

    def _save_access_log(self, emp_no, emp_name, event_type, similarity, photo_path, client_ip, device_id=None, dev_serial=None):
        """Voqeani faqat egasi tasdiqlangan kompaniya bazasiga yozish va uning WebSocket xonasiga uzatish"""
        domain, _ = self._find_device_owner(device_id, dev_serial)
        if not domain and device_id and device_id in self.connected_devices:
            domain = self.connected_devices[device_id].get("domain")

        if not domain:
            print(f"[!] Izolyatsiya: ro'yxatdan o'tmagan ISUP terminal ({device_id or dev_serial or client_ip}) hodisasi saqlanmadi")
            return

        # Flask ilovasi kontekstida bazaga yozish
        if self.app:
            with self.app.app_context():
                try:
                    from app.models.models import db, User, AccessLog
                    
                    # Foydalanuvchini FAQAT shu kompaniya ichidan qidirish
                    user = User.query.filter_by(employee_no=str(emp_no), domain=domain).first()
                    if user:
                        emp_name = user.name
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
                        raw_data=f"ISUP 5.0 TCP [{client_ip}] dev={device_id or dev_serial or ''}"
                    )
                    db.session.add(new_log)
                    db.session.commit()

                    log_dict = new_log.to_dict()
                    room_name = f"company:{domain}"
                    # Real-time WebSocket bildirishnomasi — FAQAT shu kompaniya xonasiga
                    if self.socketio:
                        self.socketio.emit("new_access_log", log_dict, to=room_name)
                        self.socketio.emit("new_event", log_dict, to=room_name)
                        self.socketio.emit("device_event", {
                            "type": "access",
                            "employee_no": emp_no,
                            "name": emp_name,
                            "time": event_dt.strftime("%H:%M:%S"),
                            "photo": photo_path,
                            "domain": domain
                        }, to=room_name)

                    # Telegram xabarnoma yuborish (kompaniya bo'yicha)
                    if domain == "orient-tech":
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
        """Faqat allaqachon kompaniyaga biriktirilgan qurilma statusini yangilash (begona qurilma qo'shmaydi)"""
        settings_file = os.path.join(self.data_dir, "settings.json")
        try:
            if not os.path.exists(settings_file):
                return
            with open(settings_file, "r", encoding="utf-8") as f:
                data = json.load(f)

            devices = data.get("devices", [])
            updated = False
            dev_id = str(dev.get("id") or "").strip().lower()
            dev_serial = str(dev.get("serialNumber") or "").strip().lower()
            for d in devices:
                d_id = str(d.get("id") or "").strip().lower()
                d_ser = str(d.get("serialNumber") or "").strip().lower()
                d_dev_id = str(d.get("deviceId") or "").strip().lower()
                if (dev_id and dev_id in (d_id, d_ser, d_dev_id)) or (dev_serial and dev_serial in (d_id, d_ser, d_dev_id)):
                    d["status"] = "online"
                    d["isOnline"] = True
                    d["lastPing"] = "Hozir"
                    d["ipAddress"] = dev["ip"]
                    d["protocol"] = "ISUP 5.0 (Online)"
                    updated = True
                    break

            if updated:
                data["devices"] = devices
                with open(settings_file, "w", encoding="utf-8") as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"[-] Settings da qurilmani yangilashda xato: {e}")

    def _notify_device_status(self, dev_id, status, details=None, domain=None):
        """SocketIO orqali qurilma statusini faqat tegishli kompaniya xonasiga yuborish"""
        if self.socketio and domain:
            payload = {
                "device_id": dev_id,
                "status": status,
                "protocol": "ISUP 5.0",
                "domain": domain,
                "details": details or {}
            }
            self.socketio.emit("device_status_update", payload, to=f"company:{domain}")

    def _check_devices_health(self):
        """Har 15 soniyada faqat EcosHR da ro'yxatdan o'tgan terminallar onlaynligini tekshirish"""
        while self.running:
            time.sleep(15)
            now = time.time()
            
            # 1. Direct TCP orqali ulangan terminallar holatini tekshirish
            for dev_id, dev in list(self.connected_devices.items()):
                if dev.get("source") != "bridge":
                    if now - dev.get("last_seen", 0) > 90:
                        dev["status"] = "offline"
                        self._notify_device_status(dev_id, "offline", dev, domain=dev.get("domain"))

            # 2. Faqat EcosHR ning o'z C++ SDK Bridge (8109) dan ulangan va EcosHR da ro'yxatdan o'tgan terminallarni tekshirish
            bridge_base = self._get_bridge_base_url()
            if not bridge_base:
                continue

            try:
                import urllib.request
                req = urllib.request.Request(f"{bridge_base}/devices", headers={"Connection": "close"})
                with urllib.request.urlopen(req, timeout=2) as resp:
                    data = json.loads(resp.read().decode())
                    bridge_devs = data.get("devices", [])
                    active_bridge_keys = set()
                    for bdev in bridge_devs:
                        b_id = bdev.get("deviceID") or bdev.get("serial")
                        if not b_id:
                            continue
                        serial = bdev.get("serial", b_id)
                        owner_domain, _ = self._find_device_owner(b_id, serial)
                        if not owner_domain:
                            continue
                        active_bridge_keys.add(b_id)
                        self.connected_devices[b_id] = {
                            "id": b_id,
                            "name": f"Terminal ({serial})",
                            "model": "Hikvision MinMoe (ISUP 5.0)",
                            "serialNumber": serial,
                            "ip": "EcosHR ISUP Bridge",
                            "port": self.cms_port,
                            "protocol": "ISUP 5.0",
                            "status": "online",
                            "last_seen": now,
                            "source": "bridge",
                            "domain": owner_domain,
                            "lUserID": bdev.get("lUserID", 0)
                        }
                        self._sync_device_with_settings(self.connected_devices[b_id])
                    for dev_id, dev in list(self.connected_devices.items()):
                        if dev.get("source") == "bridge" and dev_id not in active_bridge_keys:
                            dev["status"] = "offline"
            except Exception:
                pass

    def _get_bridge_base_url(self):
        """Faqat EcosHR ning o'z mustaqil ISUP Bridge manzilini aniqlash (CRM 8099 ga kirmaydi)"""
        env_url = (os.getenv("ISUP_BRIDGE_URL") or "").strip().rstrip("/")
        candidates = [env_url] if env_url else ["http://hr-isup:8109", "http://127.0.0.1:8109", "http://172.17.0.1:8109"]
        import urllib.request
        for bh in candidates:
            if not bh:
                continue
            try:
                req = urllib.request.Request(f"{bh}/devices", headers={"Connection": "close"})
                with urllib.request.urlopen(req, timeout=1.5) as resp:
                    if resp.status == 200:
                        return bh
            except Exception:
                pass
        return None

    def _resolve_target_devices(self, device_id=None, allowed_device_ids=None):
        """Faqat kompaniyaning o'ziga tegishli ulangan bridge qurilmalarini qaytarish"""
        allowed_set = {str(x).strip().lower() for x in (allowed_device_ids or []) if x}
        if allowed_device_ids is not None and not allowed_set:
            return []

        targets = []
        for dev in self.connected_devices.values():
            if dev.get("source") != "bridge":
                continue
            d_id = str(dev.get("id") or "").strip().lower()
            d_ser = str(dev.get("serialNumber") or "").strip().lower()
            if device_id:
                req_id = str(device_id).strip().lower()
                if req_id not in (d_id, d_ser):
                    continue
            if allowed_device_ids is not None:
                if d_id not in allowed_set and d_ser not in allowed_set:
                    continue
            targets.append(dev)
        return targets

    def push_user_and_face(self, employee_no, name, image_path=None, device_id=None, allowed_device_ids=None):
        """Faqat joriy kompaniya terminallariga xodim va yuz rasmini yuklash"""
        target_devs = self._resolve_target_devices(device_id=device_id, allowed_device_ids=allowed_device_ids)
        if not target_devs:
            return {"success": False, "error": "Kompaniyaga biriktirilgan faol ISUP Bridge terminal topilmadi"}

        bridge = self._get_bridge_base_url()
        if not bridge:
            return {"success": False, "error": "EcosHR ISUP Bridge faol emas"}

        import requests as req_lib
        import urllib.parse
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
            all_ok = False
            last_status = 500
            face_msg = ""
            for dev in target_devs:
                l_uid = dev.get("lUserID", 0)
                dev_ser = urllib.parse.quote(str(dev.get("serialNumber") or dev.get("id") or ""))
                r_user = req_lib.post(
                    f"{bridge}/ISAPI/AccessControl/UserInfo/Record?format=json&devSerial={dev_ser}&devIndex={l_uid}",
                    json=user_payload,
                    timeout=8
                )
                last_status = r_user.status_code
                face_ok = True
                if image_path and os.path.exists(image_path):
                    meta = json.dumps({
                        "faceLibType": "blackFD",
                        "FDID": "1",
                        "FPID": emp_str
                    })
                    with open(image_path, "rb") as img_f:
                        r_face = req_lib.post(
                            f"{bridge}/ISAPI/Intelligent/FDLib/FDSetUp?format=json&devSerial={dev_ser}&devIndex={l_uid}",
                            files={
                                "FaceDataRecord": (None, meta, "application/json"),
                                "img": (f"{emp_str}.jpg", img_f, "image/jpeg")
                            },
                            timeout=12
                        )
                        face_ok = r_face.status_code == 200
                        if not face_ok:
                            face_msg = r_face.text[:200]
                if r_user.status_code == 200 and face_ok:
                    all_ok = True
            return {
                "success": all_ok,
                "user_status": last_status,
                "face_ok": all_ok,
                "message": face_msg or "Kompaniya terminallariga muvaffaqiyatli yuborildi"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def reboot_device(self, device_id=None, allowed_device_ids=None):
        """Faqat kompaniya egasi bo'lgan terminalni qayta yuklash"""
        target_devs = self._resolve_target_devices(device_id=device_id, allowed_device_ids=allowed_device_ids)
        if not target_devs:
            return {"success": False, "error": "Tanlangan terminal ushbu kompaniyada faol emas"}
        bridge = self._get_bridge_base_url()
        if not bridge:
            return {"success": False, "error": "EcosHR ISUP Bridge topilmadi"}
        try:
            import urllib.request
            import urllib.parse
            dev = target_devs[0]
            dev_ser = urllib.parse.quote(str(dev.get("serialNumber") or dev.get("id") or ""))
            req = urllib.request.Request(
                f"{bridge}/ISAPI/System/reboot?devSerial={dev_ser}&devIndex={dev.get('lUserID', 0)}",
                method="PUT",
                data=b""
            )
            with urllib.request.urlopen(req, timeout=5) as resp:
                return {"success": resp.status == 200, "message": "Qayta yuklash signali yuborildi"}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def open_door(self, device_id=None, allowed_device_ids=None):
        """Faqat kompaniyaning o'z terminaliga eshikni ochish buyrug'i"""
        allowed_set = {str(x).strip().lower() for x in (allowed_device_ids or []) if x}
        if allowed_device_ids is not None and not allowed_set:
            return {"success": False, "error": "Kompaniyaga terminal biriktirilmagan"}

        # 1. Agar qurilma EcosHR ISUP Bridge orqali ulangan bo'lsa (egasi tekshirilgan)
        target_devs = self._resolve_target_devices(device_id=device_id, allowed_device_ids=allowed_device_ids)
        if target_devs:
            bridge = self._get_bridge_base_url()
            if bridge:
                payload = b"<RemoteControlDoor><cmd>open</cmd><doorNo>1</doorNo></RemoteControlDoor>"
                try:
                    import urllib.request
                    import urllib.parse
                    dev = target_devs[0]
                    dev_ser = urllib.parse.quote(str(dev.get("serialNumber") or dev.get("id") or ""))
                    url = f"{bridge}/ISAPI/AccessControl/RemoteControl/door/1?devSerial={dev_ser}&devIndex={dev.get('lUserID', 0)}"
                    req = urllib.request.Request(url, data=payload, method="PUT", headers={"Content-Type": "application/xml"})
                    with urllib.request.urlopen(req, timeout=5) as resp:
                        if resp.status == 200:
                            return {"success": True, "message": "Eshik ochish buyrug'i ISUP Bridge orqali yuborildi"}
                except Exception:
                    pass

        # 2. Agar kompaniya terminali to'g'ridan-to'g'ri aktiv TCP ulanishda bo'lsa
        conn = None
        if device_id and device_id in self.active_connections:
            if allowed_device_ids is None or str(device_id).strip().lower() in allowed_set:
                conn = self.active_connections[device_id]
        elif self.active_connections and allowed_device_ids is not None:
            for dev_k, c in self.active_connections.items():
                dev_meta = self.connected_devices.get(dev_k, {})
                d_ser = str(dev_meta.get("serialNumber") or "").strip().lower()
                if str(dev_k).strip().lower() in allowed_set or d_ser in allowed_set:
                    conn = c
                    break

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
        
        return {"success": False, "error": "Ushbu kompaniya uchun faol ISUP 5.0 terminal topilmadi"}

    def get_online_devices(self, domain=None, allowed_device_ids=None):
        """Faqat ruxsat berilgan kompaniyaga tegishli ulangan ISUP terminallar ro'yxati"""
        now = time.time()
        allowed_set = {str(x).strip().lower() for x in (allowed_device_ids or []) if x}
        online = []
        for dev_id, dev in self.connected_devices.items():
            if now - dev.get("last_seen", 0) > 90:
                continue
            d_id = str(dev.get("id") or "").strip().lower()
            d_ser = str(dev.get("serialNumber") or "").strip().lower()
            if domain and dev.get("domain") != domain:
                if not allowed_set or (d_id not in allowed_set and d_ser not in allowed_set):
                    continue
            elif allowed_device_ids is not None:
                if d_id not in allowed_set and d_ser not in allowed_set:
                    continue
            online.append(dev)
        return online
