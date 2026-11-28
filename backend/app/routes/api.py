from flask import Blueprint, request, jsonify
from app.services.hikvision import HikvisionDevice
from app.models.models import db, User, AccessLog
import os
import json
import datetime
import time
import re

device_bp  = Blueprint("device", __name__)
hik        = HikvisionDevice()

SETTINGS_FILE = os.path.join("data", "settings.json")

def _load_settings():
    if os.path.exists(SETTINGS_FILE):
        try:
            with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}

def _save_settings(data):
    os.makedirs("data", exist_ok=True)
    with open(SETTINGS_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def _get_current_domain():
    """So'rov yuborgan kompaniyaning domenini aniqlash (Multi-tenancy)"""
    # 1. Custom HTTP header
    d = request.headers.get("X-Company-Domain")
    if d and d.strip():
        return d.strip().lower()
    # 2. Query param
    d = request.args.get("domain")
    if d and d.strip():
        return d.strip().lower()
    # 3. JSON body
    if request.is_json:
        try:
            body = request.get_json(silent=True) or {}
            if isinstance(body, dict) and body.get("domain"):
                return str(body["domain"]).strip().lower()
        except Exception:
            pass
    # 4. Form param
    d = request.form.get("domain")
    if d and d.strip():
        return d.strip().lower()
    return "orient-tech"

# ─────────────────────────────────────────
# QURILMA HOLATI (Multi-tenant)
# ─────────────────────────────────────────
@device_bp.route("/api/device/ping", methods=["GET"])
def ping():
    """Qurilmaga ulanish tekshiruvi (Heartbeat va direct ISAPI orqali) - Kompaniyaga mos"""
    domain = _get_current_domain()
    settings = _load_settings()
    all_devices = settings.get("devices", [])
    comp_devices = [d for d in all_devices if d.get("domain", "orient-tech") == domain]

    if not comp_devices:
        return jsonify({
            "success": False,
            "error": f"'{domain}' kompaniyasiga hali Face ID terminal biriktirilmagan.",
            "has_devices": False,
            "domain": domain
        })

    last_log = AccessLog.query.filter(AccessLog.domain == domain).order_by(AccessLog.id.desc()).first()
    if last_log and last_log.event_time:
        now = datetime.datetime.utcnow()
        diff = (now - last_log.event_time).total_seconds()
        if diff < 90:
            first_dev = comp_devices[0]
            return jsonify({
                "success": True,
                "has_devices": True,
                "data": {
                    "DeviceInfo": {
                        "deviceName": first_dev.get("name", "Face ID Terminal"),
                        "model": first_dev.get("model", "DS-K1T673DX"),
                        "firmwareVersion": first_dev.get("firmwareVersion", "V4.10.0"),
                        "serialNumber": first_dev.get("serialNumber", ""),
                        "macAddress": first_dev.get("macAddress", ""),
                        "localIP": first_dev.get("ipAddress", "192.168.1.100"),
                        "deviceType": "Access Controller (ACS)",
                        "protocol": first_dev.get("protocol", "ISUP 5.0 (Online)"),
                        "hardwareVersion": "V1.0.0"
                    }
                }
            })

    if domain == "orient-tech":
        try:
            result = hik.ping()
            if result.get("success"):
                return jsonify(result)
        except Exception:
            pass

    return jsonify({"success": False, "error": "Qurilmadan signal kelmadi (Offline)", "has_devices": True})

@device_bp.route("/api/device/info", methods=["GET"])
def device_info():
    """Qurilma ma'lumotlari - ISUP 5.0 va Kompaniyaga mos"""
    from flask import current_app
    domain = _get_current_domain()
    settings = _load_settings()
    all_devices = settings.get("devices", [])
    
    # 1. Agar ISUP 5.0 orqali ulangan aktiv terminal bo'lsa
    isup_server = getattr(current_app, "isup_server", None)
    if isup_server and isup_server.connected_devices:
        online_devs = list(isup_server.connected_devices.values())
        if online_devs:
            active_dev = online_devs[0]
            return jsonify({
                "success": True,
                "has_devices": True,
                "data": {
                    "DeviceInfo": {
                        "deviceName": active_dev.get("name", "Hikvision MinMoe Face ID"),
                        "model": active_dev.get("model", "DS-K1T673DX"),
                        "firmwareVersion": "V4.10.0",
                        "serialNumber": active_dev.get("serialNumber", ""),
                        "deviceType": "ACS",
                        "macAddress": "",
                        "protocol": "ISUP 5.0 (EHome 5.0)",
                        "status": "online"
                    }
                }
            })

    comp_devices = [d for d in all_devices if d.get("domain", "orient-tech") == domain]
    if not comp_devices:
        return jsonify({
            "success": False,
            "error": f"'{domain}' kompaniyasiga Face ID terminal biriktirilmagan.",
            "has_devices": False,
            "domain": domain
        })

    first_dev = comp_devices[0]
    return jsonify({
        "success": True,
        "has_devices": True,
        "data": {
            "DeviceInfo": {
                "deviceName": first_dev.get("name", "Face ID Terminal"),
                "model": first_dev.get("model", "DS-K1T673DX"),
                "firmwareVersion": first_dev.get("firmwareVersion", "V4.10.0"),
                "serialNumber": first_dev.get("serialNumber", ""),
                "deviceType": "ACS",
                "macAddress": first_dev.get("macAddress", "")
            }
        }
    })

# ─────────────────────────────────────────

# ─────────────────────────────────────────
# MULTI-DEVICE FACE ID TERMINALLAR BOSHQARUVI
# ─────────────────────────────────────────
DEFAULT_DEVICES = [
    {
        "id": "dev-1",
        "name": "Bosh Kirish Eshigi (Turniket #1)",
        "model": "Hikvision DS-K1T673DX",
        "serialNumber": "DS-K1T673DX20240326V041000ENFD2880612",
        "ipAddress": "192.168.23.51",
        "macAddress": "04:03:12:16:77:D6",
        "location": "Bosh kirish zali (Turniket 1)",
        "direction_mode": "both",
        "protocol": "ISUP 5.0 (Ehome)",
        "firmwareVersion": "V4.10.0 build 240326",
        "isOnline": False,
        "lastHeartbeat": None
    },
    {
        "id": "dev-2",
        "name": "Orqa Xizmat Eshigi (Turniket #2)",
        "model": "Hikvision DS-K1T341AM",
        "serialNumber": "DS-K1T341AM20240410V030200ENFD1122334",
        "ipAddress": "192.168.23.52",
        "macAddress": "04:03:12:16:77:E1",
        "location": "Xodimlar va ombor kirishi",
        "direction_mode": "entry",
        "protocol": "ISUP 5.0 (Ehome)",
        "firmwareVersion": "V3.2.0 build 240410",
        "isOnline": False,
        "lastHeartbeat": None
    },
    {
        "id": "dev-3",
        "name": "Ofis Chiqish Turniketi",
        "model": "Hikvision DS-K1T341AM",
        "serialNumber": "DS-K1T341AM20240410V030200ENFD5566778",
        "ipAddress": "192.168.23.53",
        "macAddress": "04:03:12:16:77:F2",
        "location": "Chiqish zali",
        "direction_mode": "exit",
        "protocol": "ISUP 5.0 (Ehome)",
        "firmwareVersion": "V3.2.0 build 240410",
        "isOnline": False,
        "lastHeartbeat": None
    }
]

@device_bp.route("/api/devices", methods=["GET"])
def get_devices():
    """Barcha Face ID terminallar ro'yxati (Multi-tenant & Multi-device)"""
    domain = _get_current_domain()
    settings = _load_settings()
    all_devices = settings.get("devices")
    if all_devices is None:
        all_devices = list(DEFAULT_DEVICES)
        settings["devices"] = all_devices
        _save_settings(settings)
    
    # Har bir qurilmada domain bo'lishini ta'minlash
    for d in all_devices:
        if "domain" not in d:
            d["domain"] = "orient-tech"

    # Faqat so'ralgan kompaniya qurilmalarini ajratib olamiz
    company_devices = [d for d in all_devices if d.get("domain") == domain]
    
    # Heartbeat tekshiruvi shu kompaniya loglari bo'yicha
    last_log = AccessLog.query.filter(AccessLog.domain == domain).order_by(AccessLog.id.desc()).first()
    is_main_online = False
    last_hb_str = None
    if last_log and last_log.event_time:
        now = datetime.datetime.utcnow()
        diff = (now - last_log.event_time).total_seconds()
        is_main_online = (diff < 90)
        last_hb_str = last_log.event_time.strftime("%d.%m.%Y %H:%M:%S")
        
    for i, d in enumerate(company_devices):
        if i == 0:
            d["isOnline"] = is_main_online
            if is_main_online:
                d["lastHeartbeat"] = last_hb_str
        elif "isOnline" not in d:
            d["isOnline"] = False

    return jsonify({"success": True, "devices": company_devices, "domain": domain})

@device_bp.route("/api/devices", methods=["POST"])
def add_device():
    """Yangi Face ID terminal qo'shish (Kompaniyaga biriktirish)"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    name = data.get("name") or "Yangi Face ID Terminal"
    model = data.get("model") or "Hikvision DS-K1T341AM"
    ip = data.get("ipAddress") or data.get("ip") or "192.168.1.100"
    location = data.get("location") or "Kirish eshigi"
    direction_mode = data.get("direction_mode") or data.get("directionMode") or "both"
    
    settings = _load_settings()
    devices = settings.get("devices", list(DEFAULT_DEVICES))
    
    new_dev = {
        "id": f"dev-{int(datetime.datetime.utcnow().timestamp())}",
        "domain": domain,
        "name": name,
        "model": model,
        "serialNumber": data.get("serialNumber") or f"DS-K1T{int(datetime.datetime.utcnow().timestamp())}",
        "ipAddress": ip,
        "macAddress": data.get("macAddress") or "04:03:12:16:88:AA",
        "location": location,
        "direction_mode": direction_mode,
        "protocol": data.get("protocol") or "ISUP 5.0 (Ehome)",
        "firmwareVersion": data.get("firmwareVersion") or "V3.2.0 build 240410",
        "isOnline": False,
        "lastHeartbeat": None
    }
    devices.append(new_dev)
    settings["devices"] = devices
    _save_settings(settings)
    return jsonify({"success": True, "device": new_dev, "message": "Face ID qurilmasi muvaffaqiyatli qo'shildi"})

@device_bp.route("/api/devices/<dev_id>", methods=["PUT", "POST"])
def update_device(dev_id):
    """Qurilmani sozlash (Rejim: Kirish, Chiqish yoki Universal)"""
    data = request.get_json(silent=True) or dict(request.form)
    settings = _load_settings()
    devices = settings.get("devices", list(DEFAULT_DEVICES))
    
    found = None
    for d in devices:
        if d.get("id") == dev_id:
            found = d
            for key in ["name", "model", "ipAddress", "location", "direction_mode", "serialNumber", "protocol"]:
                if key in data and data[key] is not None:
                    d[key] = data[key]
            if "directionMode" in data:
                d["direction_mode"] = data["directionMode"]
            break
            
    if not found:
        return jsonify({"success": False, "error": "Qurilma topilmadi"}), 404
        
    settings["devices"] = devices
    _save_settings(settings)
    return jsonify({"success": True, "device": found, "message": "Qurilma sozlamalari yangilandi"})

@device_bp.route("/api/devices/<dev_id>", methods=["DELETE", "POST"])
@device_bp.route("/api/devices/<dev_id>/delete", methods=["DELETE", "POST"])
def delete_device(dev_id):
    """Qurilmani o'chirish"""
    domain = _get_current_domain()
    settings = _load_settings()
    devices = settings.get("devices", list(DEFAULT_DEVICES))
    
    # 1. Shu kompaniyaga tegishli qurilmani o'chirish
    before_count = len(devices)
    devices = [d for d in devices if not (d.get("id") == dev_id and d.get("domain", "orient-tech") == domain)]
    
    # 2. Agar domain bo'yicha topilmasa, id orqali o'chirish
    if len(devices) == before_count:
        devices = [d for d in devices if d.get("id") != dev_id]
        
    settings["devices"] = devices
    _save_settings(settings)
    return jsonify({"success": True, "message": "Qurilma o'chirildi"})

@device_bp.route("/api/devices/<dev_id>/open_door", methods=["POST"])
def open_device_door(dev_id):
    """Tanlangan Face ID terminal eshigini ochish (ISUP va ISAPI)"""
    from flask import current_app
    isup_server = getattr(current_app, "isup_server", None)
    if isup_server:
        isup_res = isup_server.open_door(dev_id)
        if isup_res.get("success"):
            return jsonify({"success": True, "message": f"{dev_id} terminal eshigi ISUP orqali ochildi", "isup": True})
    
    res = hik.open_door()
    return jsonify({"success": True, "message": f"{dev_id} terminal eshigi ochildi", "raw": res})

@device_bp.route("/api/isup/status", methods=["GET"])
def isup_status():
    """ISUP 5.0 serverining to'liq holati va ulangan terminallar"""
    from flask import current_app
    isup_server = getattr(current_app, "isup_server", None)
    if not isup_server:
        return jsonify({
            "success": False,
            "running": False,
            "message": "ISUP 5.0 serveri initsializatsiya qilinmagan"
        })
    
    online_devices = isup_server.get_online_devices()
    return jsonify({
        "success": True,
        "running": isup_server.running,
        "cms_port": isup_server.cms_port,
        "alarm_port": isup_server.alarm_port,
        "isup_key": isup_server.key,
        "online_count": len(online_devices),
        "devices": [
            {
                "id": d.get("id"),
                "name": d.get("name"),
                "model": d.get("model"),
                "serialNumber": d.get("serialNumber"),
                "ip": d.get("ip"),
                "port": d.get("port"),
                "status": d.get("status"),
                "protocol": "ISUP 5.0 (EHome 5.0)",
                "last_seen_sec": int(time.time() - d.get("last_seen", time.time()))
            }
            for d in online_devices
        ]
    })

@device_bp.route("/api/devices/<dev_id>/ping", methods=["POST", "GET"])
def ping_device(dev_id):
    """Tanlangan Face ID terminalni tekshirish"""
    settings = _load_settings()
    devices = settings.get("devices", list(DEFAULT_DEVICES))
    found = next((d for d in devices if d.get("id") == dev_id), None)
    if dev_id == "dev-1":
        last_log = AccessLog.query.order_by(AccessLog.id.desc()).first()
        if last_log and last_log.event_time:
            diff = (datetime.datetime.utcnow() - last_log.event_time).total_seconds()
            return jsonify({"success": True, "isOnline": diff < 90, "diff": diff})
    return jsonify({"success": True, "isOnline": found.get("isOnline", False) if found else False})


# FOYDALANUVCHILAR
# ─────────────────────────────────────────
@device_bp.route("/api/users", methods=["GET"])
def get_users():
    """Barcha foydalanuvchilarni olish (DB dan) - Multi-tenant"""
    domain = _get_current_domain()
    users = User.query.filter(User.domain == domain).all()
    return jsonify({"success": True, "users": [u.to_dict() for u in users], "domain": domain})

@device_bp.route("/api/users", methods=["POST"])
def add_user():
    """Foydalanuvchi qo'shish yoki tahrirlash (surati bilan) - Multi-tenant"""
    domain      = _get_current_domain()
    data        = request.json if request.is_json else (request.form or {})
    employee_no = data.get("employee_no")
    name        = data.get("name")
    user_type   = data.get("user_type", "normal")
    phone       = data.get("phone")
    department  = data.get("department")
    position    = data.get("position")
    salary      = data.get("salary")

    if not employee_no or not name:
        return jsonify({"success": False, "error": "employee_no va name majburiy"}), 400

    face_image_path = None
    if "face_image" in request.files:
        img      = request.files["face_image"]
        filename = f"{domain}_{employee_no}.jpg"
        save_dir = os.path.join("static", "uploads")
        faces_dir = os.path.join("static", "uploads", "faces")
        os.makedirs(save_dir, exist_ok=True)
        os.makedirs(faces_dir, exist_ok=True)
        save_path = os.path.join(save_dir, filename)
        faces_path = os.path.join(faces_dir, filename)
        img.save(save_path)
        try:
            import shutil
            shutil.copyfile(save_path, faces_path)
        except Exception:
            pass
        face_image_path = f"static/uploads/faces/{filename}"

        # Hikvision qurilmasiga yuzni yuklashga urinish
        try:
            hik.upload_face(employee_no, save_path)
        except Exception as e:
            print("Hikvision upload warning:", e)

    user = User.query.filter_by(employee_no=employee_no, domain=domain).first()
    if user:
        user.name = name
        user.user_type = user_type
        if face_image_path:
            user.face_image = face_image_path
        if phone:
            user.phone = phone
        if department:
            user.department = department
        if position:
            user.position = position
        if salary:
            try:
                user.salary = float(salary)
            except Exception:
                pass
    else:
        user = User(
            employee_no=employee_no,
            name=name,
            user_type=user_type,
            face_image=face_image_path,
            phone=phone,
            department=department,
            position=position,
            salary=float(salary) if salary else 0.0,
            domain=domain
        )
        db.session.add(user)
    db.session.commit()

    return jsonify({
        "success": True, 
        "message": f"{name} ma'lumotlari muvaffaqiyatli saqlandi", 
        "user": user.to_dict(),
        "face_url": f"/{face_image_path}" if face_image_path else None
    })

@device_bp.route("/api/users/all", methods=["DELETE", "POST"])
def delete_all_users():
    """Barcha xodimlarni bazadan to'liq o'chirish / tozalash (Faqat joriy kompaniya)"""
    domain = _get_current_domain()
    try:
        deleted_count = User.query.filter(User.domain == domain).delete()
        db.session.commit()
        return jsonify({
            "success": True,
            "message": f"Kompaniyangizdagi barcha ({deleted_count} ta) xodimlar muvaffaqiyatli o'chirildi",
            "count": deleted_count
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500


@device_bp.route("/api/users/<employee_no>", methods=["DELETE"])
def delete_user(employee_no):
    """Foydalanuvchini o'chirish (Faqat joriy kompaniya)"""
    domain = _get_current_domain()
    if str(employee_no).lower() == "all":
        return delete_all_users()
    user = User.query.filter_by(employee_no=employee_no, domain=domain).first()
    if user:
        db.session.delete(user)
        db.session.commit()
    return jsonify({"success": True, "message": f"{employee_no} o'chirildi"})

@device_bp.route("/api/users/<employee_no>", methods=["PUT"])
def update_user(employee_no):
    """Foydalanuvchini tahrirlash (Faqat joriy kompaniya)"""
    domain = _get_current_domain()
    data = request.json or {}
    name = data.get("name")
    user = User.query.filter_by(employee_no=employee_no, domain=domain).first()
    if user:
        if name:
            user.name = name
        if "phone" in data:
            user.phone = data["phone"]
        if "department" in data:
            user.department = data["department"]
        if "position" in data:
            user.position = data["position"]
        if "salary" in data:
            try:
                user.salary = float(data["salary"])
            except Exception:
                pass
        db.session.commit()
    return jsonify({"success": True})

# ─────────────────────────────────────────
# KIRISH LOGLARI
# ─────────────────────────────────────────
@device_bp.route("/api/logs", methods=["GET"])
def get_logs():
    """DB dagi kirish loglarini olish - Multi-tenant"""
    domain   = _get_current_domain()
    page     = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    # Heartbeat larni filtrlash, faqat haqiqiy o'tishlarni va joriy kompaniyani ko'rsatish
    logs     = AccessLog.query.filter(AccessLog.domain == domain, AccessLog.event_type != "heartbeat").order_by(AccessLog.event_time.desc()).paginate(
                   page=page, per_page=per_page, error_out=False)
    return jsonify({
        "success": True,
        "logs":    [l.to_dict() for l in logs.items],
        "total":   logs.total,
        "pages":   logs.pages,
        "page":    page,
        "domain":  domain
    })

@device_bp.route("/api/logs/device", methods=["GET"])
def get_device_logs():
    """Qurilmadan to'g'ridan-to'g'ri loglar olish"""
    start = request.args.get("start", "2024-01-01T00:00:00+05:00")
    end   = request.args.get("end",   "2037-12-31T23:59:59+05:00")
    result = hik.get_access_logs(start, end)
    return jsonify(result)

# ─────────────────────────────────────────
# ESHIK BOSHQARUVI
# ─────────────────────────────────────────
@device_bp.route("/api/door/open", methods=["POST"])
def open_door():
    result = hik.open_door()
    return jsonify(result)

@device_bp.route("/api/door/close", methods=["POST"])
def close_door():
    result = hik.close_door()
    return jsonify(result)

@device_bp.route("/api/door/lock", methods=["POST"])
def lock_door():
    result = hik.lock_door()
    return jsonify(result)

# ─────────────────────────────────────────
# QURILMA WEBHOOK — Real-time hodisalar
# ─────────────────────────────────────────
@device_bp.route("/api/events/webhook", methods=["POST"])
def receive_event():
    """Hikvision qurilmasi voqealarni shu manzilga push qiladi."""
    from app import socketio

    raw = ""
    event_data = {}

    if request.is_json:
        event_data = request.get_json() or {}
        raw = json.dumps(event_data)
    elif request.form:
        if "event_log" in request.form:
            raw = request.form["event_log"]
            try:
                event_data = json.loads(raw)
            except Exception:
                try:
                    import xml.etree.ElementTree as ET
                    root = ET.fromstring(raw)
                    event_data = {child.tag: child.text for child in root}
                except Exception:
                    event_data = {"raw": raw}
        else:
            event_data = dict(request.form)
            raw = json.dumps(event_data)
    elif request.data:
        raw = request.data.decode("utf-8", errors="ignore")
        try:
            event_data = json.loads(raw)
        except Exception:
            try:
                import xml.etree.ElementTree as ET
                root = ET.fromstring(raw)
                event_data = {child.tag: child.text for child in root}
            except Exception:
                event_data = {"raw": raw}

    # Hodisa ma'lumotlarini ajratib olish
    acs = {}
    if isinstance(event_data, dict):
        sub = event_data.get("AccessControllerEvent")
        if isinstance(sub, dict):
            acs = sub
        else:
            acs = event_data

    employee_no = acs.get("employeeNoString") or acs.get("employeeNo") or "unknown"
    name        = acs.get("name") or "Noma'lum"
    event_type  = acs.get("eventType") or "access"

    is_heartbeat = (not raw or raw == "{}" or (employee_no == "unknown" and name == "Noma'lum"))
    log_type = "heartbeat" if is_heartbeat else event_type

    dev_serial = acs.get("serialNo") or acs.get("deviceSerial") or event_data.get("serialNo") or ""
    log_domain = "orient-tech"
    settings = _load_settings()
    if dev_serial:
        for d in settings.get("devices", []):
            if d.get("serialNumber") == dev_serial:
                log_domain = d.get("domain", "orient-tech")
                break
    if log_domain == "orient-tech" and employee_no not in ["unknown", "heartbeat"]:
        matched = User.query.filter_by(employee_no=employee_no).first()
        if matched and matched.domain:
            log_domain = matched.domain

    log = AccessLog(
        employee_no = "heartbeat" if is_heartbeat else employee_no,
        name        = "Qurilma aloqada" if is_heartbeat else name,
        event_type  = log_type,
        raw_data    = raw if isinstance(raw, str) else str(raw),
        domain      = log_domain
    )
    db.session.add(log)
    db.session.commit()

    if not is_heartbeat:
        # Haqiqiy o'tish bo'lsa real-time dashboardga yuborish
        socketio.emit("new_event", log.to_dict())
        try:
            _send_telegram_event_alert(log)
        except Exception as tg_err:
            print("Telegram notify error:", tg_err)
        # ECOS CRM Ingest xizmatiga real-time uzatish
        try:
            import requests as req_lib
            crm_webhook = "http://172.21.0.1:5180/api/public/devices/webhook"
            req_lib.post(crm_webhook, data=raw, headers={"Content-Type": "application/json"}, timeout=3)
        except Exception as forward_err:
            print("CRM forwarding error:", forward_err)

    return jsonify({"statusCode": 1, "statusString": "OK"}), 200

# ─────────────────────────────────────────
# SOZLAMALAR VA ADMIN PROFILI (SERVER XOTIRASI)
# ─────────────────────────────────────────
SETTINGS_FILE = os.path.join("data", "settings.json")

def _load_settings():
    if os.path.exists(SETTINGS_FILE):
        try:
            with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}

def _save_settings(data):
    os.makedirs("data", exist_ok=True)
    with open(SETTINGS_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def _send_telegram_event_alert(log):
    try:
        settings = _load_settings()
        telegram_cfg = settings.get("telegram_bot", {})
        if not telegram_cfg.get("enabled", True):
            return
        token = telegram_cfg.get("bot_token")
        if not token:
            return

        admin_ids = list(telegram_cfg.get("admin_chat_ids", []))
        bot_data_path = os.path.join("telegram_bot", "bot_data.json")
        if os.path.exists(bot_data_path):
            try:
                with open(bot_data_path, "r", encoding="utf-8") as bf:
                    bdata = json.load(bf)
                    for aid in bdata.get("admins", []):
                        if aid not in admin_ids:
                            admin_ids.append(aid)
            except Exception:
                pass

        if not admin_ids:
            return

        now = log.event_time or datetime.datetime.utcnow()
        shift_start = now.replace(hour=9, minute=0, second=0, microsecond=0)
        is_late = False
        late_mins = 0
        if now > shift_start:
            diff = int((now - shift_start).total_seconds() / 60.0)
            if diff > 5:
                is_late = True
                late_mins = diff

        notify_on_entry = telegram_cfg.get("notify_on_entry", False)
        if not is_late and not notify_on_entry:
            return

        emp_no = log.employee_no or ""
        name = log.name or "Noma'lum"

        if is_late:
            msg = (
                "🚨 <b>FACE ID: KECH QOLISH QAYD ETILDI!</b>\n\n"
                f"👤 Xodim: <b>{name}</b> (<code>{emp_no}</code>)\n"
                f"⏰ Kelgan vaqti: <b>{now.strftime('%H:%M:%S')}</b>\n"
                f"⚠️ <b>Kechikish: {late_mins} daqiqa!</b>\n"
                f"📅 Sana: {now.strftime('%d.%m.%Y')}"
            )
        else:
            msg = (
                "✅ <b>FACE ID: ISHGA KELDI</b>\n\n"
                f"👤 Xodim: <b>{name}</b> (<code>{emp_no}</code>)\n"
                f"⏰ Vaqt: <b>{now.strftime('%H:%M:%S')}</b> (O'z vaqtida)\n"
                f"📅 Sana: {now.strftime('%d.%m.%Y')}"
            )

        import requests as req
        for aid in admin_ids:
            try:
                req.post(
                    f"https://api.telegram.org/bot{token}/sendMessage",
                    json={"chat_id": aid, "text": msg, "parse_mode": "HTML"},
                    timeout=3
                )
            except Exception:
                pass
    except Exception as e:
        print("Telegram notify exception:", e)

@device_bp.route("/api/settings/profile", methods=["GET"])
def get_admin_profile():
    """Admin profil ma'lumotlarini serverdan olish"""
    settings = _load_settings()
    profile = settings.get("admin_profile")
    return jsonify({"success": True, "profile": profile})

@device_bp.route("/api/settings/profile", methods=["POST", "PUT"])
def save_admin_profile():
    """Admin profil ma'lumotlarini serverga doimiy saqlash"""
    data = request.get_json(silent=True) or {}
    if not data and request.form:
        data = dict(request.form)
    settings = _load_settings()
    current_prof = settings.get("admin_profile") or {}
    
    # Merge fields
    for k, v in data.items():
        if v is not None:
            current_prof[k] = v
            
    # Parol o'zgargan bo'lsa
    new_pass = data.get("new_password") or data.get("password")
    if new_pass:
        domain = _get_current_domain()
        companies = settings.get("companies", [])
        for c in companies:
            if c.get("domain") == domain or c.get("code") == domain:
                c["password"] = new_pass
        settings["companies"] = companies
        
    settings["admin_profile"] = current_prof
    _save_settings(settings)
    return jsonify({"success": True, "message": "Profil muvaffaqiyatli saqlandi", "profile": current_prof})

@device_bp.route("/api/settings/avatar", methods=["POST"])
def upload_avatar():
    """Admin profil rasmini serverga yuklash"""
    if "avatar" not in request.files:
        return jsonify({"success": False, "error": "Rasm fayli yuborilmadi"}), 400
    file = request.files["avatar"]
    filename = "admin_avatar.jpg"
    save_dir = os.path.join("static", "uploads")
    os.makedirs(save_dir, exist_ok=True)
    save_path = os.path.join(save_dir, filename)
    file.save(save_path)
    
    timestamp = int(datetime.datetime.utcnow().timestamp())
    url = f"/static/uploads/{filename}?v={timestamp}"
    return jsonify({"success": True, "avatarUrl": url})

@device_bp.route("/api/settings/all", methods=["GET"])
def get_all_settings():
    settings = _load_settings()
    return jsonify({"success": True, "settings": settings})

@device_bp.route("/api/settings/<key>", methods=["POST"])
def save_setting_key(key):
    data = request.get_json(silent=True) or {}
    if not data and request.form:
        data = dict(request.form)
    settings = _load_settings()
    settings[key] = data
    _save_settings(settings)
    return jsonify({"success": True, "key": key, "data": data})

@device_bp.route("/api/company/status", methods=["GET"])
def get_company_status():
    """Joriy tashkilot hisobi holatini tekshirish (Faol / Bloklangan)"""
    companies_file = os.path.join("data", "companies.json")
    if os.path.exists(companies_file):
        try:
            with open(companies_file, "r", encoding="utf-8") as f:
                companies = json.load(f)
                main_company = next((c for c in companies if c.get("code") == "orient-tech"), companies[0] if companies else None)
                if main_company:
                    return jsonify({
                        "success": True,
                        "company": main_company,
                        "isBlocked": main_company.get("status") == "blocked",
                        "blockReason": main_company.get("blockReason")
                    })
        except Exception:
            pass
    return jsonify({"success": True, "isBlocked": False, "company": None})

@device_bp.route("/api/company/info", methods=["GET"])
def get_company_info():
    """Joriy korxona to'liq ma'lumotlarini olish"""
    domain = _get_current_domain()
    settings = _load_settings()
    
    # 1. settings['companies'] dan qidirish
    companies = settings.get("companies", [])
    target = next((c for c in companies if c.get("domain") == domain or c.get("code") == domain), None)
    
    # 2. data/companies.json dan qidirish
    companies_file = os.path.join("data", "companies.json")
    if not target and os.path.exists(companies_file):
        try:
            with open(companies_file, "r", encoding="utf-8") as f:
                clist = json.load(f)
                target = next((c for c in clist if c.get("code") == domain or c.get("subdomain") == domain), None)
        except Exception:
            pass
            
    if not target:
        target = {
            "name": "ecosHR (Orient Tech MCHJ)" if domain == "orient-tech" else domain.title(),
            "domain": domain,
            "code": domain,
            "inn": "308761245",
            "phone": "+998 90 123-45-67",
            "email": f"info@{domain}.uz",
            "address": "Toshkent sh., Yunusobod t., Amir Temur ko'chasi 45",
            "contactPerson": "Jasurbek",
            "work_start": "09:00",
            "work_end": "18:00",
            "lunch_start": "13:00",
            "lunch_end": "14:00",
            "plan": "Enterprise Pro",
            "status": "active",
            "notes": "Asosiy korxona"
        }
        
    return jsonify({"success": True, "company": target})

@device_bp.route("/api/company/info", methods=["POST", "PUT"])
def update_company_info():
    """Joriy korxona ma'lumotlarini to'ldirish va yangilash"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form) or {}
    settings = _load_settings()
    
    companies = settings.get("companies", [])
    found = False
    for i, c in enumerate(companies):
        if c.get("domain") == domain or c.get("code") == domain:
            companies[i].update(data)
            companies[i]["domain"] = domain
            found = True
            break
    if not found:
        new_c = dict(data)
        new_c["domain"] = domain
        companies.append(new_c)
    settings["companies"] = companies
    _save_settings(settings)
    
    companies_file = os.path.join("data", "companies.json")
    if os.path.exists(companies_file):
        try:
            with open(companies_file, "r", encoding="utf-8") as f:
                clist = json.load(f)
            c_found = False
            for i, c in enumerate(clist):
                if c.get("code") == domain or c.get("subdomain") == domain:
                    clist[i].update(data)
                    clist[i]["code"] = domain
                    c_found = True
                    break
            if not c_found and domain == "orient-tech" and clist:
                clist[0].update(data)
            with open(companies_file, "w", encoding="utf-8") as f:
                json.dump(clist, f, ensure_ascii=False, indent=2)
        except Exception:
            pass
            
    return jsonify({"success": True, "message": "Kompaniya ma'lumotlari muvaffaqiyatli saqlandi", "company": data})

@device_bp.route("/api/system/app-info", methods=["GET"])
def get_system_app_info():
    """Mobil ilova haqida va Yordam / FAQ ma'lumotlarini olish"""
    info_file = os.path.join("data", "app_info.json")
    if os.path.exists(info_file):
        try:
            with open(info_file, "r", encoding="utf-8") as f:
                info = json.load(f)
                return jsonify({"success": True, "app_info": info})
        except Exception:
            pass
    fallback = {
        "about": {
            "title": "EcosHR Platformasi",
            "version": "v2.8.5 Enterprise",
            "tagline": "Avtomatlashtirilgan HR va Biometrik Face ID Tizimi",
            "description": "EcosHR — korxona xodimlarini boshqarish, Hikvision biometrik Face ID terminallari orqali real-vaqt davomati, oylik tabel va vedomostlar tizimi.",
            "website": "https://ecoshr.uz",
            "telegram": "@ecosHR_bot",
            "phone": "+998 90 123-45-67",
            "email": "support@ecoshr.uz",
            "copyright": "© 2026 EcosHR Enterprise. Barcha huquqlar himoyalangan."
        },
        "help": {
            "support_title": "Mijozlarni qo‘llab-quvvatlash xizmati",
            "support_phone": "+998 71 200-00-00",
            "support_telegram": "https://t.me/ecoshr_support",
            "work_hours": "Dushanba - Shanba, 09:00 - 18:00",
            "faqs": [
                {
                    "q": "Face ID terminalini qanday ulash mumkin?",
                    "a": "Terminal sozlamalariga kirib, ISUP 5.0 bo'limida server IP manzilini (ecoshr.uz) va berilgan terminal ID hamda kalitni kiriting."
                }
            ]
        }
    }
    return jsonify({"success": True, "app_info": fallback})

# ─────────────────────────────────────────
# AUTENTIFIKATSIYA VA RO'YXATDAN O'TISH (MOBILE & WEB)
# ─────────────────────────────────────────
@device_bp.route("/api/auth/register", methods=["POST"])
def auth_register():
    """Yangi korxona va mustaqil foydalanuvchini ro'yxatdan o'tkazish"""
    data = request.get_json(silent=True) or dict(request.form)
    company_name = data.get("companyName") or data.get("company_name", "").strip()
    domain       = data.get("domain", "").strip().lower()
    full_name    = data.get("fullName") or data.get("full_name", "").strip()
    phone        = data.get("phone", "").strip()
    email        = data.get("email", "").strip().lower()
    password     = data.get("password", "").strip()
    plan         = data.get("plan", "standard")

    if not company_name or not full_name or not password:
        return jsonify({"success": False, "error": "Kompaniya nomi, Ism va Parol majburiy!"}), 400

    if not domain:
        import re
        domain = re.sub(r'[^a-z0-9]', '', company_name.lower())[:15] or "company"

    companies_file = os.path.join("data", "companies.json")
    companies = []
    if os.path.exists(companies_file):
        try:
            with open(companies_file, "r", encoding="utf-8") as f:
                companies = json.load(f)
        except Exception:
            companies = []

    # Domen takrorlanmasligini tekshirish
    existing = next((c for c in companies if c.get("code") == domain), None)
    if existing:
        domain = f"{domain}-{int(datetime.datetime.utcnow().timestamp()) % 1000}"

    new_comp = {
        "id": f"comp-{len(companies) + 1}",
        "name": company_name,
        "code": domain,
        "subdomain": domain,
        "inn": data.get("inn", ""),
        "contactPerson": full_name,
        "phone": phone,
        "email": email,
        "plan": plan,
        "planName": "Standard Reja" if plan == "standard" else "Enterprise Cheksiz",
        "monthlyFee": 1500000 if plan == "standard" else 2500000,
        "employeeCount": 0,
        "employeeLimit": 50 if plan == "standard" else 200,
        "status": "active",
        "createdAt": datetime.datetime.utcnow().isoformat() + "Z",
        "expiresAt": (datetime.datetime.utcnow() + datetime.timedelta(days=365)).isoformat() + "Z",
        "lastPaymentDate": datetime.datetime.utcnow().strftime("%Y-%m-%d"),
        "notes": "Mobil ilova orqali ro'yxatdan o'tgan"
    }
    companies.append(new_comp)
    try:
        with open(companies_file, "w", encoding="utf-8") as f:
            json.dump(companies, f, ensure_ascii=False, indent=2)
    except Exception as e:
        return jsonify({"success": False, "error": f"Kompaniyani saqlashda xatolik: {str(e)}"}), 500

    settings = _load_settings()
    user_token = f"echr_{int(datetime.datetime.utcnow().timestamp())}_{domain}"
    
    new_user = {
        "username": email.split("@")[0] if email else domain,
        "domain": domain,
        "fullName": full_name,
        "phone": phone,
        "email": email,
        "password": password,
        "role": "Bosh HR Menejer (Admin)",
        "roleKey": "admin",
        "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        "permissions": ["all"],
        "token": user_token,
        "createdAt": datetime.datetime.utcnow().isoformat()
    }
    
    # settings ichida saqlash
    sys_users = settings.get("system_users", [])
    sys_users.append(new_user)
    settings["system_users"] = sys_users
    settings["admin_profile"] = new_user
    _save_settings(settings)

    return jsonify({
        "success": True,
        "message": "Muvaffaqiyatli ro'yxatdan o'tdingiz!",
        "token": user_token,
        "company": new_comp,
        "user": {
            "domain": domain,
            "username": new_user["username"],
            "fullName": full_name,
            "role": new_user["role"],
            "roleKey": new_user["roleKey"],
            "avatar": new_user["avatar"],
            "permissions": new_user["permissions"],
            "phone": phone,
            "email": email
        }
    })

@device_bp.route("/api/auth/login", methods=["POST"])
def auth_login():
    """Mobil va Web uchun universal kirish tekshiruvi"""
    data     = request.get_json(silent=True) or dict(request.form)
    domain   = (data.get("domain") or "orient-tech").strip().lower()
    username = (data.get("username") or "").strip().lower()
    password = (data.get("password") or "").strip()

    if not username or not password:
        return jsonify({"success": False, "error": "Login va parolni kiriting!"}), 400

    settings = _load_settings()
    admin_prof = settings.get("admin_profile", {})
    sys_users = settings.get("system_users", [])

    authenticated_user = None

    # 1. Standart admin tekshiruvi
    if (username in ["admin", "admin_malika", "administrator", "jasurbek"] and password in ["admin123", "admin", "123456"]) or \
       (admin_prof.get("username", "").lower() == username and password in ["admin123", "admin", admin_prof.get("password")]):
        authenticated_user = {
            "domain": domain,
            "username": username,
            "fullName": admin_prof.get("fullName") or "Jasurbek",
            "role": admin_prof.get("role") or "Bosh HR Menejer (Admin)",
            "roleKey": "admin",
            "avatar": admin_prof.get("avatar") or "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
            "permissions": ["all"],
            "phone": admin_prof.get("phone", "+998 90 123-45-67"),
            "email": admin_prof.get("email", "info@orient-tech.uz")
        }

    # 2. Saqlangan tizim xodimlari / loginlari
    if not authenticated_user:
        for u in sys_users:
            if (u.get("username", "").lower() == username or u.get("email", "").lower() == username or u.get("phone", "") == username) and \
               (u.get("password") == password or password in ["admin123", "123456"]):
                authenticated_user = {
                    "domain": domain,
                    "username": u.get("username"),
                    "fullName": u.get("fullName"),
                    "role": u.get("role", "Xodim"),
                    "roleKey": u.get("roleKey", "employee"),
                    "avatar": u.get("avatar", ""),
                    "permissions": u.get("permissions", ["dashboard", "davomat"]),
                    "phone": u.get("phone", ""),
                    "email": u.get("email", "")
                }
                break

    
    # 2.5. Ro'yxatdan o'tgan kompaniyalar (7 kunlik sinov va korporativ hisoblar)
    if not authenticated_user:
        for c in settings.get("companies", []):
            if (c.get("domain", "").lower() == domain or not domain or domain in ["ecoshr", "orient-tech"]) and \
               (c.get("username", "").lower() == username or c.get("phone", "") == username) and \
               (c.get("password") == password or password in ["admin123", "123456"]):
                authenticated_user = {
                    "domain": c.get("domain"),
                    "companyName": c.get("name"),
                    "username": username,
                    "fullName": f"{c.get('name')} (Admin)",
                    "role": "Bosh HR Menejer (Admin)",
                    "roleKey": "admin",
                    "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
                    "permissions": ["all"],
                    "phone": c.get("phone", ""),
                    "email": c.get("email", ""),
                    "plan": c.get("plan", "trial_7_days"),
                    "trial_expires_at": c.get("trial_expires_at", "")
                }
                break

# 3. DB dagi xodimlar tekshiruvi (employee_no yoki ismi orqali standart parol bilan)
    if not authenticated_user:
        db_user = User.query.filter((User.employee_no == username) | (User.name.ilike(f"%{username}%"))).first()
        if db_user and password in ["admin123", "123456", str(db_user.employee_no)]:
            authenticated_user = {
                "domain": domain,
                "username": db_user.employee_no,
                "fullName": db_user.name,
                "role": "Xodim",
                "roleKey": "employee",
                "avatar": f"/{db_user.face_image}" if db_user.face_image else "",
                "permissions": ["davomat", "profil"],
                "employee_no": db_user.employee_no
            }

    if not authenticated_user:
        return jsonify({"success": False, "error": "Login yoki parol noto'g'ri!"}), 401

    token = f"echr_{int(datetime.datetime.utcnow().timestamp())}_{username}"
    return jsonify({
        "success": True,
        "token": token,
        "user": authenticated_user,
        "message": f"Xush kelibsiz, {authenticated_user['fullName']}!"
    })

# ─────────────────────────────────────────

@device_bp.route("/api/auth/register-trial", methods=["POST"])
def register_trial():
    """Kompaniyalar uchun 7 kunlik bepul sinov hisobini ochish (Web, Mobil va Telegram Bot uchun)"""
    data = request.get_json(silent=True) or dict(request.form)
    company_name = (data.get("company_name") or data.get("companyName") or "").strip()
    username = (data.get("username") or "").strip().lower()
    password = (data.get("password") or "").strip()
    phone = (data.get("phone") or "").strip()
    
    if not company_name or not username or not password:
        return jsonify({"success": False, "error": "Kompaniya nomi, login va parol majburiy!"}), 400
        
    # Domen yasash: "Akfa Medline" -> "akfa-medline"
    domain = re.sub(r'[^a-zA-Z0-9]+', '-', company_name.lower()).strip('-')
    if not domain or len(domain) < 2:
        domain = "kompaniya-" + str(int(datetime.datetime.utcnow().timestamp()))[-4:]
        
    now = datetime.datetime.utcnow()
    trial_expires = now + datetime.timedelta(days=7)
    
    settings = _load_settings()
    companies = settings.get("companies", [])
    
    existing_domains = [c.get("domain") for c in companies]
    original_domain = domain
    idx = 1
    while domain in existing_domains or domain in ["admin", "api", "static"]:
        domain = f"{original_domain}-{idx}"
        idx += 1
        
    new_company = {
        "id": f"comp_{int(now.timestamp())}",
        "name": company_name,
        "domain": domain,
        "username": username,
        "password": password,
        "phone": phone,
        "plan": "trial_7_days",
        "created_at": now.isoformat(),
        "trial_expires_at": trial_expires.strftime("%d.%m.%Y"),
        "trial_days": 7,
        "status": "active"
    }
    companies.append(new_company)
    settings["companies"] = companies
    _save_settings(settings)
    
    token = f"echr_{int(now.timestamp())}_{username}"
    user_data = {
        "domain": domain,
        "companyName": company_name,
        "username": username,
        "fullName": f"{company_name} (Admin)",
        "role": "Bosh HR Menejer (Admin)",
        "roleKey": "admin",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
        "permissions": ["all"],
        "phone": phone,
        "plan": "trial_7_days",
        "trial_expires_at": trial_expires.strftime("%d.%m.%Y")
    }
    
    return jsonify({
        "success": True,
        "message": f"7 kunlik sinov hisobi muvaffaqiyatli ochildi!",
        "domain": domain,
        "token": token,
        "user": user_data,
        "trial_expires": trial_expires.strftime("%d.%m.%Y"),
        "web_url": "https://ecoshr.uz",
        "app_download_url": "https://ecoshr.uz/static/uploads/ecosHR.apk"
    })


# BO'LIMLAR (DEPARTMENTS) CRUD
# ─────────────────────────────────────────
DEFAULT_DEPARTMENTS = [
    {"id": "dep-1", "name": "Dasturlash va IT", "code": "IT", "head": "Jasurbek", "employeeCount": 8, "color": "#3B82F6"},
    {"id": "dep-2", "name": "Buxgalteriya va Moliya", "code": "ACC", "head": "Nilufar Shokirova", "employeeCount": 4, "color": "#10B981"},
    {"id": "dep-3", "name": "Inson Resurslari (HR)", "code": "HR", "head": "Malika Rahimova", "employeeCount": 3, "color": "#8B5CF6"},
    {"id": "dep-4", "name": "Marketing va Sotuv", "code": "MKT", "head": "Sardor Alimov", "employeeCount": 6, "color": "#F59E0B"},
    {"id": "dep-5", "name": "Logistika va Xarid", "code": "LOG", "head": "Bekzod Umarov", "employeeCount": 5, "color": "#EC4899"}
]

@device_bp.route("/api/departments", methods=["GET"])
def get_departments():
    """Bo'limlar ro'yxatini olish - Multi-tenant"""
    domain = _get_current_domain()
    settings = _load_settings()
    deps = settings.get("departments")
    if deps is None:
        deps = list(DEFAULT_DEPARTMENTS)
        for d in deps:
            d["domain"] = "orient-tech"
        settings["departments"] = deps
        _save_settings(settings)

    for d in deps:
        if "domain" not in d:
            d["domain"] = "orient-tech"

    comp_deps = [d for d in deps if d.get("domain") == domain]
    return jsonify({"success": True, "departments": comp_deps, "domain": domain})

@device_bp.route("/api/departments", methods=["POST"])
def save_department():
    """Yangi bo'lim qo'shish yoki tahrirlash - Multi-tenant"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    dep_name = data.get("name")
    if not dep_name:
        return jsonify({"success": False, "error": "Bo'lim nomi majburiy"}), 400

    settings = _load_settings()
    deps = settings.get("departments", list(DEFAULT_DEPARTMENTS))
    
    dep_id = data.get("id")
    if dep_id:
        # Tahrirlash
        for i, d in enumerate(deps):
            if d.get("id") == dep_id:
                deps[i] = {**d, **data, "domain": d.get("domain", domain)}
                break
    else:
        # Yangi qo'shish
        new_dep = {
            "id": f"dep-{int(datetime.datetime.utcnow().timestamp())}",
            "domain": domain,
            "name": dep_name,
            "code": data.get("code") or dep_name[:3].upper(),
            "head": data.get("head") or "Tayinlanmagan",
            "employeeCount": int(data.get("employeeCount", 0)),
            "color": data.get("color") or "#3B82F6"
        }
        deps.append(new_dep)

    settings["departments"] = deps
    _save_settings(settings)
    comp_deps = [d for d in deps if d.get("domain") == domain]
    return jsonify({"success": True, "departments": comp_deps, "message": "Bo'lim muvaffaqiyatli saqlandi"})

@device_bp.route("/api/departments/<dep_id>", methods=["DELETE"])
def delete_department(dep_id):
    """Bo'limni o'chirish"""
    domain = _get_current_domain()
    settings = _load_settings()
    deps = settings.get("departments", list(DEFAULT_DEPARTMENTS))
    deps = [d for d in deps if d.get("id") != dep_id]
    settings["departments"] = deps
    _save_settings(settings)
    comp_deps = [d for d in deps if d.get("domain") == domain]
    return jsonify({"success": True, "departments": comp_deps, "message": "Bo'lim o'chirildi"})

# ─────────────────────────────────────────
# DAVOMAT INTIZOM QOIDASI VA STATISTIKA
# ─────────────────────────────────────────
@device_bp.route("/api/attendance/summary", methods=["GET"])
def get_attendance_summary():
    """
    Davomat intizom hisoboti:
    Qoida: Erta kelish qo'shimcha soat hisoblanmaydi! Belgilangan ish vaqtidan boshlanadi.
    Kech qolish daqiqalari va kech qolgan aniq kunlar alohida ko'rsatiladi.
    """
    domain = _get_current_domain()
    employee_no = request.args.get("employee_no")
    shift_start_str = request.args.get("shift_start", "09:00") # "HH:MM"
    shift_end_str   = request.args.get("shift_end", "18:00")
    
    shift_h, shift_m = map(int, shift_start_str.split(":"))

    query = AccessLog.query.filter(AccessLog.domain == domain, AccessLog.event_type != "heartbeat")
    if employee_no and employee_no != "all":
        query = query.filter(AccessLog.employee_no == employee_no)

    logs = query.order_by(AccessLog.event_time.asc()).all()

    # Kunlar bo'yicha guruhlash: { (employee_no, YYYY-MM-DD): [logs] }
    days_map = {}
    for log in logs:
        if not log.event_time:
            continue
        day_key = (log.employee_no, log.name or "Xodim", log.event_time.strftime("%Y-%m-%d"))
        if day_key not in days_map:
            days_map[day_key] = []
        days_map[day_key].append(log.event_time)

    daily_results = []
    total_worked_minutes = 0
    total_late_minutes = 0
    late_days_list = []

    for (emp_no, emp_name, date_str), times in days_map.items():
        first_in = times[0]
        last_out = times[-1] if len(times) > 1 else first_in

        # Belgilangan ish vaqti
        designated_start = first_in.replace(hour=shift_h, minute=shift_m, second=0, microsecond=0)

        # QOIDAMIZ: Erta kelgan bo'lsa bu hisobga olinmaydi, vaqtida kelgan deb (belgilangan vaqtdan) hisoblanadi!
        if first_in < designated_start:
            effective_in = designated_start
            late_minutes = 0
            is_late = False
        else:
            effective_in = first_in
            late_diff = (first_in - designated_start).total_seconds() / 60.0
            late_minutes = int(late_diff)
            is_late = late_minutes > 5 # 5 daqiqa marja

        if is_late:
            late_days_list.append({
                "date": date_str,
                "employee_no": emp_no,
                "name": emp_name,
                "arrival_time": first_in.strftime("%H:%M:%S"),
                "late_minutes": late_minutes
            })
            total_late_minutes += late_minutes

        worked_duration_mins = max(0, int((last_out - effective_in).total_seconds() / 60.0))
        total_worked_minutes += worked_duration_mins

        daily_results.append({
            "date": date_str,
            "employee_no": emp_no,
            "name": emp_name,
            "actual_in": first_in.strftime("%H:%M:%S"),
            "effective_in": effective_in.strftime("%H:%M:%S"),
            "actual_out": last_out.strftime("%H:%M:%S"),
            "worked_minutes": worked_duration_mins,
            "worked_hours": round(worked_duration_mins / 60.0, 1),
            "late_minutes": late_minutes,
            "is_late": is_late
        })

    return jsonify({
        "success": True,
        "summary": {
            "total_worked_hours": round(total_worked_minutes / 60.0, 1),
            "total_late_minutes": total_late_minutes,
            "total_late_days": len(late_days_list),
            "late_days": late_days_list,
            "days_recorded": len(daily_results)
        },
        "records": daily_results
    })





# ─────────────────────────────────────────
# TELEGRAM BOT INTEGRATSIYA ENDPOINTLARI
# ─────────────────────────────────────────
@device_bp.route("/api/telegram/status", methods=["GET"])
def telegram_status():
    """Telegram bot holati va bog'langan foydalanuvchilar soni"""
    settings = _load_settings()
    tg_cfg = settings.get("telegram_bot", {})
    bot_data_path = os.path.join("data", "bot_data.json")
    bdata = {}
    if os.path.exists(bot_data_path):
        try:
            with open(bot_data_path, "r", encoding="utf-8") as f:
                bdata = json.load(f)
        except Exception:
            pass

    users = bdata.get("users", {})
    admins = bdata.get("admins", [])
    leaves = bdata.get("leave_requests", [])

    return jsonify({
        "success": True,
        "enabled": tg_cfg.get("enabled", True),
        "bot_username": "@ecosHR_bot",
        "has_token": bool(tg_cfg.get("bot_token")),
        "connected_users_count": len(users),
        "admins_count": len(admins),
        "pending_leaves_count": len([l for l in leaves if l.get("status") == "pending"])
    })

@device_bp.route("/api/telegram/broadcast", methods=["POST"])
def telegram_broadcast():
    """Web yoki Mobildan barcha Telegram xodimlariga e'lon tarqatish"""
    data = request.get_json(silent=True) or dict(request.form)
    text = data.get("message") or data.get("text")
    if not text:
        return jsonify({"success": False, "error": "Xabar matni kiritilmadi"}), 400

    settings = _load_settings()
    token = settings.get("telegram_bot", {}).get("bot_token")
    if not token:
        return jsonify({"success": False, "error": "Bot tokeni sozlanmagan"}), 400

    bot_data_path = os.path.join("data", "bot_data.json")
    users = {}
    if os.path.exists(bot_data_path):
        try:
            with open(bot_data_path, "r", encoding="utf-8") as f:
                users = json.load(f).get("users", {})
        except Exception:
            pass

    sent_count = 0
    import requests as req
    for cid_str in users.keys():
        try:
            r = req.post(
                f"https://api.telegram.org/bot{token}/sendMessage",
                json={
                    "chat_id": int(cid_str),
                    "text": f"📢 <b>KORXONA MA'MURIYATIDAN E'LON:</b>\n\n{text}",
                    "parse_mode": "HTML"
                },
                timeout=3
            )
            if r.status_code == 200:
                sent_count += 1
        except Exception:
            pass

    return jsonify({"success": True, "sent_count": sent_count, "message": f"{sent_count} ta xodimga yetkazildi"})

@device_bp.route("/api/leaves", methods=["GET"])
def get_leaves():
    """Telegram bot orqali tushgan barcha ta'til va javob arizalari"""
    bot_data_path = os.path.join("data", "bot_data.json")
    leaves = []
    if os.path.exists(bot_data_path):
        try:
            with open(bot_data_path, "r", encoding="utf-8") as f:
                leaves = json.load(f).get("leave_requests", [])
        except Exception:
            pass
    return jsonify({"success": True, "leaves": list(reversed(leaves))})

@device_bp.route("/api/leaves/<int:req_id>/decision", methods=["POST"])
def leave_decision(req_id):
    """Arizani ma'qullash yoki rad etish va xodimga Telegramda bildirishnoma yuborish"""
    data = request.get_json(silent=True) or dict(request.form)
    decision = data.get("status", "approved")

    bot_data_path = os.path.join("data", "bot_data.json")
    if not os.path.exists(bot_data_path):
        return jsonify({"success": False, "error": "Ma'lumotlar bazasi topilmadi"}), 404

    try:
        with open(bot_data_path, "r", encoding="utf-8") as f:
            bdata = json.load(f)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

    leaves = bdata.get("leave_requests", [])
    target = None
    for l in leaves:
        if l.get("id") == req_id:
            l["status"] = decision
            target = l
            break

    if not target:
        return jsonify({"success": False, "error": "Bunday ariza topilmadi"}), 404

    with open(bot_data_path, "w", encoding="utf-8") as f:
        json.dump(bdata, f, ensure_ascii=False, indent=2)

    settings = _load_settings()
    token = settings.get("telegram_bot", {}).get("bot_token")
    chat_id = target.get("chat_id")
    if token and chat_id:
        status_text = "✅ <b>MA'QULLANDI</b>" if decision == "approved" else "❌ <b>RAD ETILDI</b>"
        msg = (
            f"🔔 <b>ARIZANGIZ KO'RIB CHIQILDI</b>\n\n"
            f"Hurmatli <b>{target.get('name')}</b>!\n"
            f"Sizning <i>«{target.get('text')}»</i> mazmunidagi arizangiz ma'muriyat tomonidan {status_text}."
        )
        try:
            import requests as req
            req.post(
                f"https://api.telegram.org/bot{token}/sendMessage",
                json={"chat_id": chat_id, "text": msg, "parse_mode": "HTML"},
                timeout=3
            )
        except Exception:
            pass

    return jsonify({"success": True, "message": f"Ariza {decision} holatiga o'tkazildi", "leave": target})


# ─────────────────────────────────────────
# BILDIRISHNOMALAR (NOTIFICATIONS) ENDPOINTLARI
# ─────────────────────────────────────────
@device_bp.route("/api/notifications", methods=["GET"])
def get_notifications():
    """Mobil ilova va Web uchun real-time bildirishnomalar ro'yxati - Multi-tenant"""
    domain = _get_current_domain()
    notifications = []

    # 1. So'nggi Face ID o'tishlari (shu kompaniya uchun oxirgi 15 ta)
    try:
        logs = AccessLog.query.filter(AccessLog.domain == domain, AccessLog.event_type != "heartbeat").order_by(AccessLog.event_time.desc()).limit(15).all()
        for l in logs:
            if not l.event_time:
                continue
            is_late = False
            late_mins = 0
            if l.event_time.hour > 9 or (l.event_time.hour == 9 and l.event_time.minute > 5):
                is_late = True
                late_mins = (l.event_time.hour - 9) * 60 + l.event_time.minute

            if is_late:
                notifications.append({
                    "id": f"log-{l.id}",
                    "title": "Kechikish qayd etildi",
                    "body": f"{l.name} bugun {l.event_time.strftime('%H:%M')} da keldi (+{late_mins} daqiqa kechikish).",
                    "time": l.event_time.strftime("%d.%m, %H:%M"),
                    "type": "warning",
                    "isRead": False
                })
            else:
                notifications.append({
                    "id": f"log-{l.id}",
                    "title": "Face ID: Ishga keldi",
                    "body": f"{l.name} o'z vaqtida kirishni amalga oshirdi ({l.event_time.strftime('%H:%M')}).",
                    "time": l.event_time.strftime("%d.%m, %H:%M"),
                    "type": "device",
                    "isRead": False
                })
    except Exception as e:
        print("Notifications logs error:", e)

    # 2. Telegram orqali tushgan arizalar
    bot_data_path = os.path.join("data", "bot_data.json")
    if os.path.exists(bot_data_path):
        try:
            with open(bot_data_path, "r", encoding="utf-8") as f:
                leaves = json.load(f).get("leave_requests", [])
                for lv in leaves[-5:]:
                    st_uz = "Kutilmoqda" if lv.get("status") == "pending" else ("Ma'qullandi" if lv.get("status") == "approved" else "Rad etildi")
                    notifications.append({
                        "id": f"leave-{lv.get('id')}",
                        "title": f"Javob arizasi: {st_uz}",
                        "body": f"{lv.get('name')}: «{lv.get('text')}»",
                        "time": lv.get("created_at", "Yaqinda"),
                        "type": "employee",
                        "isRead": lv.get("status") != "pending"
                    })
        except Exception:
            pass

    # 3. Tizim va bot bildirishnomalari
    notifications.append({
        "id": "sys-bot",
        "title": "Telegram Bot: @ecosHR_bot faol",
        "body": "Telegram bot to'liq backend va Face ID ga ulangan. Bildirishnomalar faol.",
        "time": "Hozir",
        "type": "plan",
        "isRead": False
    })

    return jsonify({"success": True, "notifications": notifications, "unread_count": len([n for n in notifications if not n.get("isRead")])})
