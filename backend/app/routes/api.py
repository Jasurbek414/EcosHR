from flask import Blueprint, request, jsonify
from app.services.hikvision import HikvisionDevice
from app.models.models import db, User, AccessLog
from app.utils.security import (
    create_auth_token,
    get_authenticated_payload,
    hash_password,
    is_hashed_password,
    require_admin,
    require_auth,
    verify_password,
)
from app.utils.timezone import now_tashkent_naive
import os
import json
import datetime
import time
import re

device_bp    = Blueprint("device", __name__)
hik          = HikvisionDevice()

SETTINGS_FILE = os.path.join("data", "settings.json")
BOT_DATA_FILE = os.path.join("data", "bot_data.json")
COMPANIES_FILE = os.path.join("data", "companies.json")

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
    # 0. Tasdiqlangan Bearer token ichidagi domen ustuvor (Superadmin bundan mustasno)
    payload = get_authenticated_payload()
    if payload and payload.get("domain") and str(payload.get("roleKey", "")).upper() != "SUPER_ADMIN":
        return str(payload["domain"]).strip().lower()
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


def _find_company_record(domain: str):
    """Find company metadata from companies.json or settings.json by code/domain/subdomain."""
    domain = (domain or "orient-tech").strip().lower()
    if os.path.exists(COMPANIES_FILE):
        try:
            with open(COMPANIES_FILE, "r", encoding="utf-8") as f:
                for c in json.load(f):
                    if c.get("code", "").lower() == domain or c.get("subdomain", "").lower() == domain or c.get("domain", "").lower() == domain:
                        return c
        except Exception:
            pass
    settings = _load_settings()
    for c in settings.get("companies", []):
        if c.get("domain", "").lower() == domain or c.get("code", "").lower() == domain:
            return c
    return None


def _is_company_blocked_or_expired(company: dict | None):
    """Return (is_blocked, reason) for a company record."""
    if not company:
        return False, None
    if company.get("status") == "blocked":
        return True, company.get("blockReason") or "Tashkilot hisobi administrator tomonidan vaqtincha to'xtatilgan."
    now = now_tashkent_naive()
    exp_iso = company.get("expiresAt")
    if exp_iso:
        try:
            exp_dt = datetime.datetime.fromisoformat(str(exp_iso).replace("Z", "+00:00")).replace(tzinfo=None)
            if exp_dt < now:
                return True, f"Obuna muddati tugagan ({exp_dt.strftime('%d.%m.%Y')}). Iltimos, to'lovni amalga oshiring."
        except Exception:
            pass
    trial_exp = company.get("trial_expires_at")
    if trial_exp and company.get("plan") == "trial_7_days":
        try:
            exp_dt = datetime.datetime.strptime(str(trial_exp).strip(), "%d.%m.%Y").replace(hour=23, minute=59, second=59)
            if exp_dt < now:
                return True, f"7 kunlik bepul sinov muddati ({trial_exp}) yakunlandi. Tizimdan foydalanishni davom ettirish uchun tarifni faollashtiring."
        except Exception:
            pass
    return False, None

# ─────────────────────────────────────────
# QURILMA HOLATI (Multi-tenant)
# ─────────────────────────────────────────
def _get_company_devices(domain, settings=None):
    """Faqat berilgan kompaniyaga tegishli terminallar ro'yxatini qaytarish"""
    s = settings if settings is not None else _load_settings()
    all_devs = s.get("devices") or []
    return [d for d in all_devs if str(d.get("domain") or "orient-tech").strip().lower() == domain]


def _get_company_device_identifiers(domain, settings=None):
    """Kompaniyaga tegishli barcha terminal ID va seriya raqamlari ro'yxati"""
    ids = []
    for d in _get_company_devices(domain, settings):
        for key in ("id", "serialNumber", "deviceId"):
            val = str(d.get(key) or "").strip()
            if val:
                ids.append(val)
    return ids


def _find_company_device(dev_id, domain, settings=None):
    """Faqat shu kompaniyaga tegishli terminalni topish"""
    target = str(dev_id or "").strip()
    for d in _get_company_devices(domain, settings):
        if str(d.get("id") or "").strip() == target or str(d.get("serialNumber") or "").strip() == target:
            return d
    return None


def _get_lan_hik_client(domain, dev_id=None, settings=None):
    """Faqat kompaniyaning o'z LAN terminaliga ISAPI klienti qaytarish (hech qachon begona terminalga emas)"""
    devs = _get_company_devices(domain, settings)
    target = None
    if dev_id:
        target = _find_company_device(dev_id, domain, settings)
    if not target:
        target = next((d for d in devs if str(d.get("connectionType") or "").lower() == "lan" and d.get("ipAddress")), None)
    if target and str(target.get("connectionType") or "").lower() == "lan" and target.get("ipAddress"):
        return HikvisionDevice(
            ip=target.get("ipAddress"),
            username=target.get("username") or "admin",
            password=target.get("password") or ""
        )
    if domain == "orient-tech" and os.getenv("ALLOW_LEGACY_LAN_DEVICE", "false").lower() == "true":
        return hik
    return None


@device_bp.route("/api/device/ping", methods=["GET"])
@require_auth
def ping():
    """Qurilmaga ulanish tekshiruvi (Heartbeat va kompaniya terminali orqali) - Multi-tenant"""
    domain = _get_current_domain()
    settings = _load_settings()
    comp_devices = _get_company_devices(domain, settings)

    if not comp_devices:
        return jsonify({
            "success": False,
            "error": f"'{domain}' kompaniyasiga hali Face ID terminal biriktirilmagan.",
            "has_devices": False,
            "domain": domain
        })

    from flask import current_app
    isup_server = getattr(current_app, "isup_server", None)
    if isup_server:
        allowed_ids = _get_company_device_identifiers(domain, settings)
        online_devs = isup_server.get_online_devices(domain=domain, allowed_device_ids=allowed_ids)
        if online_devs:
            active_dev = online_devs[0]
            return jsonify({
                "success": True,
                "has_devices": True,
                "data": {
                    "DeviceInfo": {
                        "deviceName": active_dev.get("name", "Face ID Terminal"),
                        "model": active_dev.get("model", "DS-K1T673DX"),
                        "firmwareVersion": "V4.10.0",
                        "serialNumber": active_dev.get("serialNumber", ""),
                        "macAddress": "",
                        "localIP": active_dev.get("ip", ""),
                        "deviceType": "Access Controller (ACS)",
                        "protocol": "ISUP 5.0 (Online)",
                        "hardwareVersion": "V1.0.0"
                    }
                }
            })

    last_log = AccessLog.query.filter(AccessLog.domain == domain).order_by(AccessLog.id.desc()).first()
    if last_log and last_log.event_time:
        now = now_tashkent_naive()
        diff = abs((now - last_log.event_time).total_seconds())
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

    lan_client = _get_lan_hik_client(domain, settings=settings)
    if lan_client:
        try:
            result = lan_client.ping()
            if result.get("success"):
                return jsonify(result)
        except Exception:
            pass

    return jsonify({"success": False, "error": "Qurilmadan signal kelmadi (Offline)", "has_devices": True})

@device_bp.route("/api/device/info", methods=["GET"])
@require_auth
def device_info():
    """Qurilma ma'lumotlari - faqat joriy kompaniya terminali"""
    from flask import current_app
    domain = _get_current_domain()
    settings = _load_settings()
    comp_devices = _get_company_devices(domain, settings)

    # 1. Faqat shu kompaniyaga biriktirilgan aktiv ISUP terminalni tekshirish
    isup_server = getattr(current_app, "isup_server", None)
    if isup_server and comp_devices:
        allowed_ids = _get_company_device_identifiers(domain, settings)
        online_devs = isup_server.get_online_devices(domain=domain, allowed_device_ids=allowed_ids)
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
# MULTI-DEVICE FACE ID TERMINALLAR BOSHQARUVI (QAT'IY IZOLYATSIYA)
# ─────────────────────────────────────────

@device_bp.route("/api/devices", methods=["GET"])
@require_auth
def get_devices():
    """Faqat joriy kompaniyaga tegishli Face ID terminallar ro'yxati"""
    from flask import current_app
    domain = _get_current_domain()
    settings = _load_settings()
    company_devices = [dict(d) for d in _get_company_devices(domain, settings)]

    isup_server = getattr(current_app, "isup_server", None)
    online_map = {}
    if isup_server:
        allowed_ids = _get_company_device_identifiers(domain, settings)
        for odev in isup_server.get_online_devices(domain=domain, allowed_device_ids=allowed_ids):
            for k in (odev.get("id"), odev.get("serialNumber")):
                if k:
                    online_map[str(k).strip().lower()] = odev

    # Heartbeat tekshiruvi faqat shu kompaniya loglari bo'yicha
    last_log = AccessLog.query.filter(AccessLog.domain == domain).order_by(AccessLog.id.desc()).first()
    is_recent_log = False
    last_hb_str = None
    if last_log and last_log.event_time:
        now = now_tashkent_naive()
        diff = abs((now - last_log.event_time).total_seconds())
        is_recent_log = (diff < 90)
        last_hb_str = last_log.event_time.strftime("%d.%m.%Y %H:%M:%S")

    for i, d in enumerate(company_devices):
        d.pop("password", None)
        d_id_low = str(d.get("id") or "").strip().lower()
        d_ser_low = str(d.get("serialNumber") or "").strip().lower()
        matched_isup = online_map.get(d_ser_low) or online_map.get(d_id_low)
        if matched_isup:
            d["isOnline"] = True
            d["status"] = "online"
            d["lastPing"] = f"{int(time.time() - matched_isup.get('last_seen', time.time()))}s oldin"
        elif i == 0 and is_recent_log:
            d["isOnline"] = True
            d["status"] = "online"
            d["lastHeartbeat"] = last_hb_str
        else:
            d["isOnline"] = bool(d.get("isOnline", False))
            if not d["isOnline"] and not d.get("status"):
                d["status"] = "offline"

    return jsonify({"success": True, "devices": company_devices, "domain": domain})

@device_bp.route("/api/devices", methods=["POST"])
@require_admin
def add_device():
    """Yangi Face ID terminal qo'shish (Faqat shu kompaniyaga biriktirish, dublikat seriyani bloklash)"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    name = str(data.get("name") or "Yangi Face ID Terminal").strip()
    model = str(data.get("model") or "Hikvision DS-K1T341AM").strip()
    ip = str(data.get("ipAddress") or data.get("ip") or "").strip()
    location = str(data.get("location") or "Kirish eshigi").strip()
    direction_mode = data.get("direction_mode") or data.get("directionMode") or data.get("direction") or "both"
    serial = str(data.get("serialNumber") or f"DS-K1T{int(datetime.datetime.utcnow().timestamp())}").strip()

    settings = _load_settings()
    devices = settings.get("devices") or []

    # Seriya raqami boshqa kompaniyaga biriktirilmaganligini qat'iy tekshirish
    serial_low = serial.lower()
    for existing in devices:
        ex_ser = str(existing.get("serialNumber") or "").strip().lower()
        ex_dom = str(existing.get("domain") or "orient-tech").strip().lower()
        if serial_low and ex_ser == serial_low and ex_dom != domain:
            return jsonify({
                "success": False,
                "error": "Bu terminal seriya raqami boshqa kompaniyaga biriktirilgan! Boshqa terminal kiriting."
            }), 409

    new_dev = {
        "id": f"dev-{int(time.time() * 1000)}",
        "domain": domain,
        "name": name,
        "model": model,
        "serialNumber": serial,
        "ipAddress": ip,
        "macAddress": data.get("macAddress") or "",
        "location": location,
        "direction_mode": direction_mode,
        "connectionType": data.get("connectionType") or ("lan" if ip and not ip.startswith("ISUP") else "isup"),
        "protocol": data.get("protocol") or "ISUP 5.0 (Ehome)",
        "firmwareVersion": data.get("firmwareVersion") or "V4.10.0",
        "isOnline": False,
        "status": "offline",
        "lastHeartbeat": None
    }
    devices.append(new_dev)
    settings["devices"] = devices
    _save_settings(settings)
    return jsonify({
        "success": True,
        "device": new_dev,
        "webhookUrl": f"/api/events/webhook?domain={domain}",
        "message": "Face ID qurilmasi kompaniyangizga muvaffaqiyatli biriktirildi"
    })

@device_bp.route("/api/devices/<dev_id>", methods=["PUT", "POST"])
@require_admin
def update_device(dev_id):
    """Faqat joriy kompaniya terminalini tahrirlash"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    settings = _load_settings()
    devices = settings.get("devices") or []

    new_serial = str(data.get("serialNumber") or "").strip()
    if new_serial:
        for existing in devices:
            if (
                existing.get("id") != dev_id
                and str(existing.get("serialNumber") or "").strip().lower() == new_serial.lower()
                and str(existing.get("domain") or "orient-tech").strip().lower() != domain
            ):
                return jsonify({
                    "success": False,
                    "error": "Bu terminal seriya raqami boshqa kompaniyaga biriktirilgan!"
                }), 409

    found = None
    for d in devices:
        if d.get("id") == dev_id and str(d.get("domain") or "orient-tech").strip().lower() == domain:
            found = d
            for key in ["name", "model", "ipAddress", "location", "direction_mode", "serialNumber", "protocol", "connectionType"]:
                if key in data and data[key] is not None:
                    d[key] = data[key]
            if "directionMode" in data:
                d["direction_mode"] = data["directionMode"]
            if "direction" in data and data["direction"] is not None:
                d["direction_mode"] = data["direction"]
            break

    if not found:
        return jsonify({"success": False, "error": "Qurilma sizning kompaniyangizda topilmadi"}), 404

    settings["devices"] = devices
    _save_settings(settings)
    return jsonify({"success": True, "device": found, "message": "Qurilma sozlamalari yangilandi"})

@device_bp.route("/api/devices/<dev_id>", methods=["DELETE", "POST"])
@device_bp.route("/api/devices/<dev_id>/delete", methods=["DELETE", "POST"])
@require_admin
def delete_device(dev_id):
    """Faqat joriy kompaniyaga tegishli qurilmani o'chirish"""
    domain = _get_current_domain()
    settings = _load_settings()
    devices = settings.get("devices") or []

    before_count = len(devices)
    devices = [
        d for d in devices
        if not (d.get("id") == dev_id and str(d.get("domain") or "orient-tech").strip().lower() == domain)
    ]

    if len(devices) == before_count:
        return jsonify({"success": False, "error": "Qurilma sizning kompaniyangizda topilmadi"}), 404

    settings["devices"] = devices
    _save_settings(settings)
    return jsonify({"success": True, "message": "Qurilma o'chirildi"})

@device_bp.route("/api/devices/<dev_id>/open_door", methods=["POST"])
@require_auth
def open_device_door(dev_id):
    """Faqat joriy kompaniya terminalining eshigini ochish (ISUP va LAN ISAPI)"""
    from flask import current_app
    domain = _get_current_domain()
    settings = _load_settings()
    dev = _find_company_device(dev_id, domain, settings)
    if not dev:
        return jsonify({"success": False, "error": "Qurilma sizning kompaniyangizda topilmadi"}), 404

    allowed_ids = _get_company_device_identifiers(domain, settings)
    isup_server = getattr(current_app, "isup_server", None)
    if isup_server:
        isup_res = isup_server.open_door(dev.get("serialNumber") or dev_id, allowed_device_ids=allowed_ids)
        if isup_res.get("success"):
            return jsonify({"success": True, "message": f"{dev.get('name', dev_id)} eshigi ISUP orqali ochildi", "isup": True})

    lan_client = _get_lan_hik_client(domain, dev_id=dev_id, settings=settings)
    if lan_client:
        res = lan_client.open_door()
        return jsonify({"success": bool(res.get("success")), "message": f"{dev.get('name', dev_id)} eshigi ochildi", "raw": res})

    return jsonify({"success": False, "error": "Terminal faol emas (ISUP yoki LAN ulanmagan)"}), 400


@device_bp.route("/api/device/reboot", methods=["POST"])
@require_admin
def reboot_device():
    """Faqat joriy kompaniya terminalini masofadan qayta yuklash"""
    from flask import current_app
    domain = _get_current_domain()
    data = request.get_json(silent=True) or {}
    dev_id = data.get("terminalId")
    settings = _load_settings()

    if dev_id and not _find_company_device(dev_id, domain, settings):
        return jsonify({"success": False, "error": "Qurilma sizning kompaniyangizda topilmadi"}), 404

    allowed_ids = _get_company_device_identifiers(domain, settings)
    if not allowed_ids:
        return jsonify({"success": False, "error": "Kompaniyaga biriktirilgan terminal yo'q"}), 404

    isup_server = getattr(current_app, "isup_server", None)
    if isup_server:
        res = isup_server.reboot_device(dev_id, allowed_device_ids=allowed_ids)
        if res.get("success"):
            return jsonify({"success": True, "message": res.get("message", "Terminal qayta yuklanmoqda")})
    return jsonify({"success": False, "error": "Faol ISUP Bridge terminal topilmadi"}), 400


@device_bp.route("/api/sync/all", methods=["POST"])
@require_admin
def sync_all_users_to_terminals():
    """Joriy kompaniyadagi xodimlarni FAQAT shu kompaniyaning terminallariga yuklash"""
    from flask import current_app
    domain = _get_current_domain()
    settings = _load_settings()
    allowed_ids = _get_company_device_identifiers(domain, settings)
    if not allowed_ids:
        return jsonify({
            "success": False,
            "error": f"'{domain}' kompaniyasiga hali Face ID terminal biriktirilmagan. Avval terminal qo'shing."
        }), 400

    users = User.query.filter_by(domain=domain, is_active=True).all()
    isup_server = getattr(current_app, "isup_server", None)
    lan_client = _get_lan_hik_client(domain, settings=settings)
    pushed = 0
    failed = 0
    for u in users:
        img_disk = u.face_image.lstrip("/") if u.face_image else None
        ok = False
        if isup_server:
            res = isup_server.push_user_and_face(u.employee_no, u.name, img_disk, allowed_device_ids=allowed_ids)
            ok = bool(res.get("success"))
        if not ok and lan_client and img_disk and os.path.exists(img_disk):
            try:
                hik_res = lan_client.upload_face(u.employee_no, img_disk)
                ok = bool(hik_res.get("success"))
            except Exception:
                ok = False
        if ok:
            pushed += 1
        else:
            failed += 1
    return jsonify({
        "success": True,
        "total": len(users),
        "pushed": pushed,
        "failed": failed,
        "message": f"{len(users)} ta xodimdan {pushed} tasi kompaniya terminallariga sinxronlandi"
    })

@device_bp.route("/api/isup/status", methods=["GET"])
def isup_status():
    """ISUP 5.0 serveri holati; ulangan terminallar faqat avtorizatsiyadan o'tgan kompaniya kesimida beriladi"""
    from flask import current_app
    isup_server = getattr(current_app, "isup_server", None)
    if not isup_server:
        return jsonify({
            "success": False,
            "running": False,
            "message": "ISUP 5.0 serveri initsializatsiya qilinmagan"
        })

    payload = get_authenticated_payload()
    if not payload or not payload.get("domain"):
        # Autentifikatsiyasiz so'rovda begona qurilmalar seriya raqami va IP larini oshkor qilmaslik
        return jsonify({
            "success": True,
            "running": isup_server.running,
            "cms_port": isup_server.cms_port,
            "alarm_port": isup_server.alarm_port,
            "online_count": 0,
            "devices": []
        })

    domain = str(payload["domain"]).strip().lower()
    settings = _load_settings()
    allowed_ids = _get_company_device_identifiers(domain, settings)
    online_devices = isup_server.get_online_devices(domain=domain, allowed_device_ids=allowed_ids)

    return jsonify({
        "success": True,
        "running": isup_server.running,
        "cms_port": isup_server.cms_port,
        "alarm_port": isup_server.alarm_port,
        "isup_key": isup_server.key,
        "domain": domain,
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
@require_auth
def ping_device(dev_id):
    """Faqat joriy kompaniya terminalini tekshirish"""
    from flask import current_app
    domain = _get_current_domain()
    settings = _load_settings()
    found = _find_company_device(dev_id, domain, settings)
    if not found:
        return jsonify({"success": False, "error": "Qurilma sizning kompaniyangizda topilmadi"}), 404

    isup_server = getattr(current_app, "isup_server", None)
    if isup_server:
        allowed_ids = _get_company_device_identifiers(domain, settings)
        online = isup_server.get_online_devices(domain=domain, allowed_device_ids=allowed_ids)
        for o in online:
            if o.get("id") in (found.get("id"), found.get("serialNumber")) or o.get("serialNumber") in (found.get("id"), found.get("serialNumber")):
                return jsonify({"success": True, "isOnline": True, "protocol": "ISUP 5.0"})

    lan_client = _get_lan_hik_client(domain, dev_id=dev_id, settings=settings)
    if lan_client:
        res = lan_client.ping()
        if res.get("success"):
            return jsonify({"success": True, "isOnline": True, "protocol": "LAN ISAPI"})

    return jsonify({"success": True, "isOnline": bool(found.get("isOnline", False))})


# FOYDALANUVCHILAR
# ─────────────────────────────────────────
@device_bp.route("/api/users", methods=["GET"])
@require_auth
def get_users():
    """Barcha foydalanuvchilarni olish (DB dan) - Multi-tenant"""
    domain = _get_current_domain()
    users = User.query.filter(User.domain == domain).order_by(User.id.asc()).all()
    return jsonify({"success": True, "users": [u.to_dict() for u in users], "domain": domain})

@device_bp.route("/api/users", methods=["POST"])
@require_auth
def add_user():
    """Foydalanuvchi qo'shish yoki tahrirlash (surati bilan) - Multi-tenant"""
    domain      = _get_current_domain()
    data        = request.json if request.is_json else (request.form or {})
    employee_no = str(data.get("employee_no") or "").strip()
    name        = str(data.get("name") or "").strip()
    user_type   = data.get("user_type", "normal")
    phone       = data.get("phone")
    email       = data.get("email")
    department  = data.get("department")
    position    = data.get("position")
    salary      = data.get("salary")
    work_mode   = data.get("work_mode") or data.get("workMode") or "oybay"
    daily_rate  = data.get("daily_rate") or data.get("dailyRate")
    hourly_rate = data.get("hourly_rate") or data.get("hourlyRate")
    shift_start = data.get("shift_start") or "09:00"
    shift_end   = data.get("shift_end") or "18:00"
    joined_date = data.get("joined_date") or data.get("joinedDate")
    location    = data.get("location")
    skills      = data.get("skills")
    if isinstance(skills, list):
        skills = ", ".join(str(s) for s in skills)

    if not employee_no or not name:
        return jsonify({"success": False, "error": "employee_no va name majburiy"}), 400

    existing_user = User.query.filter_by(employee_no=employee_no, domain=domain).first()
    if not existing_user:
        company_rec = _find_company_record(domain)
        emp_limit = int(company_rec.get("employeeLimit", 0)) if company_rec else 0
        if emp_limit > 0:
            current_cnt = User.query.filter_by(domain=domain).count()
            if current_cnt >= emp_limit:
                return jsonify({
                    "success": False,
                    "error": f"Tarif limiti tugadi ({emp_limit} ta xodim). Tarifni kengaytirish uchun administratorga murojaat qiling."
                }), 403

    face_image_path = None
    face_pushed = False
    face_push_message = ""
    if "face_image" in request.files:
        img      = request.files["face_image"]
        safe_emp_no = re.sub(r'[^a-zA-Z0-9_-]', '', employee_no)
        filename = f"{domain}_{safe_emp_no}.jpg"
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

        # Faqat shu kompaniyaning o'z terminallariga yuzni yuklash (ISUP Bridge -> shu kompaniya LAN terminali)
        from flask import current_app
        isup_server = getattr(current_app, "isup_server", None)
        allowed_ids = _get_company_device_identifiers(domain)
        if isup_server and allowed_ids:
            try:
                isup_res = isup_server.push_user_and_face(
                    employee_no, name, save_path, allowed_device_ids=allowed_ids
                )
                face_pushed = bool(isup_res.get("success"))
                face_push_message = isup_res.get("message") or isup_res.get("error") or ""
            except Exception as e:
                face_push_message = str(e)
        if not face_pushed:
            lan_client = _get_lan_hik_client(domain)
            if lan_client:
                try:
                    lan_res = lan_client.upload_face(employee_no, save_path)
                    face_pushed = bool(lan_res.get("success"))
                    face_push_message = lan_res.get("message") or face_push_message
                except Exception as e:
                    face_push_message = str(e)
        if not face_pushed and not face_push_message:
            face_push_message = "Rasm serverga saqlandi (faol terminal topilmadi)"

    user = existing_user
    if user:
        user.name = name
        user.user_type = user_type
        if face_image_path:
            user.face_image = face_image_path
        if phone is not None:
            user.phone = phone
        if email is not None:
            user.email = email
        if department is not None:
            user.department = department
        if position is not None:
            user.position = position
        if salary is not None:
            try:
                user.salary = float(str(salary).replace(",", "").replace(" ", ""))
            except Exception:
                pass
        if work_mode:
            user.work_mode = work_mode
        if daily_rate is not None:
            try:
                user.daily_rate = float(daily_rate)
            except Exception:
                pass
        if hourly_rate is not None:
            try:
                user.hourly_rate = float(hourly_rate)
            except Exception:
                pass
        if shift_start:
            user.shift_start = shift_start
        if shift_end:
            user.shift_end = shift_end
        if joined_date:
            user.joined_date = joined_date
        if location:
            user.location = location
        if skills is not None:
            user.skills = skills
    else:
        parsed_salary = 0.0
        if salary is not None:
            try:
                parsed_salary = float(str(salary).replace(",", "").replace(" ", ""))
            except Exception:
                parsed_salary = 0.0
        user = User(
            employee_no=employee_no,
            name=name,
            user_type=user_type,
            face_image=face_image_path,
            phone=phone,
            email=email,
            department=department,
            position=position,
            salary=parsed_salary,
            work_mode=work_mode,
            daily_rate=float(daily_rate) if daily_rate else 0.0,
            hourly_rate=float(hourly_rate) if hourly_rate else 0.0,
            shift_start=shift_start,
            shift_end=shift_end,
            joined_date=joined_date or now_tashkent_naive().strftime("%d.%m.%Y"),
            location=location or "Toshkent, Bosh ofis",
            skills=skills,
            domain=domain
        )
        db.session.add(user)
    db.session.commit()

    return jsonify({
        "success": True, 
        "message": f"{name} ma'lumotlari muvaffaqiyatli saqlandi", 
        "user": user.to_dict(),
        "face_url": f"/{face_image_path}" if face_image_path else None,
        "face_pushed": face_pushed,
        "face_push_message": face_push_message
    })

@device_bp.route("/api/users/all", methods=["DELETE", "POST"])
@require_admin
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
@require_admin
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
@require_auth
def update_user(employee_no):
    """Foydalanuvchini tahrirlash (Faqat joriy kompaniya)"""
    domain = _get_current_domain()
    data = request.json or {}
    user = User.query.filter_by(employee_no=employee_no, domain=domain).first()
    if not user:
        return jsonify({"success": False, "error": "Xodim topilmadi"}), 404
    for field in ["name", "phone", "email", "department", "position", "work_mode", "shift_start", "shift_end", "location", "status", "joined_date"]:
        if field in data and data[field] is not None:
            setattr(user, field, data[field])
    for camel, snake in [("workMode", "work_mode"), ("dailyRate", "daily_rate"), ("hourlyRate", "hourly_rate"), ("joinedDate", "joined_date")]:
        if camel in data and data[camel] is not None:
            setattr(user, snake, data[camel])
    if "skills" in data and data["skills"] is not None:
        user.skills = ", ".join(data["skills"]) if isinstance(data["skills"], list) else str(data["skills"])
    if "hiring_data" in data and data["hiring_data"] is not None:
        user.hiring_json = json.dumps(data["hiring_data"], ensure_ascii=False)
    if "schedule_data" in data and data["schedule_data"] is not None:
        user.schedule_json = json.dumps(data["schedule_data"], ensure_ascii=False)
    if "salary" in data and data["salary"] is not None:
        try:
            user.salary = float(str(data["salary"]).replace(",", "").replace(" ", ""))
        except Exception:
            pass
    db.session.commit()
    return jsonify({"success": True, "user": user.to_dict()})

# ─────────────────────────────────────────
# KIRISH LOGLARI
# ─────────────────────────────────────────
@device_bp.route("/api/logs", methods=["GET"])
@require_auth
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
@require_admin
def get_device_logs():
    """Faqat joriy kompaniya LAN terminalidan loglar olish"""
    domain = _get_current_domain()
    lan_client = _get_lan_hik_client(domain)
    if not lan_client:
        return jsonify({"success": False, "error": "Ushbu kompaniyada to'g'ridan-to'g'ri LAN terminal sozlanmagan"}), 400
    start = request.args.get("start", "2024-01-01T00:00:00+05:00")
    end   = request.args.get("end",   "2037-12-31T23:59:59+05:00")
    result = lan_client.get_access_logs(start, end)
    return jsonify(result)

# ─────────────────────────────────────────
# ESHIK BOSHQARUVI (FAQAT SHU KOMPANIYA TERMINALI)
# ─────────────────────────────────────────
@device_bp.route("/api/door/open", methods=["POST"])
@require_auth
def open_door():
    domain = _get_current_domain()
    lan_client = _get_lan_hik_client(domain)
    if not lan_client:
        return jsonify({"success": False, "error": "Kompaniyaga LAN terminal biriktirilmagan"}), 400
    return jsonify(lan_client.open_door())

@device_bp.route("/api/door/close", methods=["POST"])
@require_auth
def close_door():
    domain = _get_current_domain()
    lan_client = _get_lan_hik_client(domain)
    if not lan_client:
        return jsonify({"success": False, "error": "Kompaniyaga LAN terminal biriktirilmagan"}), 400
    return jsonify(lan_client.close_door())

@device_bp.route("/api/door/lock", methods=["POST"])
@require_auth
def lock_door():
    domain = _get_current_domain()
    lan_client = _get_lan_hik_client(domain)
    if not lan_client:
        return jsonify({"success": False, "error": "Kompaniyaga LAN terminal biriktirilmagan"}), 400
    return jsonify(lan_client.lock_door())

# ─────────────────────────────────────────
# QURILMA WEBHOOK — Real-time hodisalar (Qat'iy multi-tenant izolyatsiya)
# ─────────────────────────────────────────
@device_bp.route("/api/events/webhook", methods=["POST"])
def receive_event():
    """Hikvision qurilmasi voqealarni faqat egasi tasdiqlangan kompaniya bazasiga push qiladi."""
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

    dev_serial = (
        acs.get("serialNo")
        or acs.get("deviceSerial")
        or event_data.get("serialNo")
        or event_data.get("deviceSerial")
        or request.args.get("serial")
        or ""
    ).strip()
    query_domain = (
        request.args.get("domain")
        or request.headers.get("X-Company-Domain")
        or (event_data.get("domain") if isinstance(event_data, dict) else None)
        or ""
    ).strip().lower()

    settings = _load_settings()
    device_domain = None
    if dev_serial:
        ser_low = dev_serial.lower()
        for d in settings.get("devices", []):
            d_ser = str(d.get("serialNumber") or "").strip().lower()
            d_id = str(d.get("id") or "").strip().lower()
            if ser_low in (d_ser, d_id):
                device_domain = str(d.get("domain") or "orient-tech").strip().lower()
                break

    if device_domain and query_domain and device_domain != query_domain:
        return jsonify({
            "success": False,
            "error": "Terminal boshqa kompaniyaga tegishli, so'rov rad etildi"
        }), 403

    resolved_domain = device_domain or query_domain
    if not resolved_domain:
        return jsonify({
            "success": False,
            "error": "Ro'yxatdan o'tmagan terminal yoki kompaniya domeni ko'rsatilmagan"
        }), 403

    # Agar query_domain berilgan bo'lsa, kompaniya mavjudligini tekshirish
    if not device_domain and resolved_domain != "orient-tech" and not _find_company_record(resolved_domain):
        return jsonify({"success": False, "error": "Noma'lum kompaniya domeni"}), 403

    if employee_no not in ["unknown", "heartbeat"]:
        matched = User.query.filter_by(employee_no=str(employee_no), domain=resolved_domain).first()
        if matched and matched.name:
            name = matched.name

    log = AccessLog(
        employee_no = "heartbeat" if is_heartbeat else str(employee_no),
        name        = "Qurilma aloqada" if is_heartbeat else name,
        event_type  = log_type,
        event_time  = now_tashkent_naive(),
        raw_data    = raw if isinstance(raw, str) else str(raw),
        domain      = resolved_domain
    )
    db.session.add(log)
    db.session.commit()

    if not is_heartbeat:
        # Faqat tegishli kompaniya WebSocket xonasiga uzatish
        room_name = f"company:{resolved_domain}"
        socketio.emit("new_event", log.to_dict(), to=room_name)
        socketio.emit("new_access_log", log.to_dict(), to=room_name)
        try:
            _send_telegram_event_alert(log, domain=resolved_domain)
        except Exception as tg_err:
            print("Telegram notify error:", tg_err)

    return jsonify({"statusCode": 1, "statusString": "OK", "domain": resolved_domain}), 200

# ─────────────────────────────────────────
# SOZLAMALAR VA ADMIN PROFILI (SERVER XOTIRASI)
# ─────────────────────────────────────────

def _send_telegram_event_alert(log, domain=None):
    try:
        settings = _load_settings()
        target_domain = (domain or getattr(log, "domain", None) or "orient-tech").strip().lower()
        company_tg_map = settings.get("company_telegram", {}) if isinstance(settings.get("company_telegram"), dict) else {}
        if target_domain in company_tg_map:
            telegram_cfg = company_tg_map[target_domain]
        elif target_domain == "orient-tech":
            telegram_cfg = settings.get("telegram_bot", {})
        else:
            return

        if not telegram_cfg.get("enabled", True):
            return
        token = telegram_cfg.get("bot_token")
        if not token:
            return

        admin_ids = list(telegram_cfg.get("admin_chat_ids", []))
        if target_domain == "orient-tech" and os.path.exists(BOT_DATA_FILE):
            try:
                with open(BOT_DATA_FILE, "r", encoding="utf-8") as bf:
                    bdata = json.load(bf)
                    for aid in bdata.get("admins", []):
                        if aid not in admin_ids:
                            admin_ids.append(aid)
            except Exception:
                pass

        if not admin_ids:
            return

        now = log.event_time or now_tashkent_naive()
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
@require_auth
def get_admin_profile():
    """Admin profil ma'lumotlarini serverdan olish"""
    settings = _load_settings()
    profile = dict(settings.get("admin_profile") or {})
    profile.pop("password", None)
    profile.pop("password_hash", None)
    return jsonify({"success": True, "profile": profile or None})

@device_bp.route("/api/settings/profile", methods=["POST", "PUT"])
@require_auth
def save_admin_profile():
    """Admin profil ma'lumotlarini serverga doimiy saqlash"""
    data = request.get_json(silent=True) or {}
    if not data and request.form:
        data = dict(request.form)
    settings = _load_settings()
    current_prof = settings.get("admin_profile") or {}
    
    # Merge fields (parolni ochiq saqlamaslik)
    for k, v in data.items():
        if v is not None and k not in ("password", "new_password", "old_password", "password_hash"):
            current_prof[k] = v
            
    # Parol o'zgargan bo'lsa (hash bilan saqlash)
    new_pass = data.get("new_password") or data.get("password")
    old_pass = data.get("old_password")
    if new_pass and str(new_pass).strip():
        if old_pass is not None:
            stored_pw = current_prof.get("password_hash") or current_prof.get("password") or "admin123"
            if not verify_password(str(old_pass).strip(), stored_pw):
                return jsonify({"success": False, "error": "Joriy parol noto'g'ri!"}), 400
        hashed = hash_password(str(new_pass).strip())
        current_prof["password_hash"] = hashed
        current_prof.pop("password", None)
        domain = _get_current_domain()
        companies = settings.get("companies", [])
        for c in companies:
            if c.get("domain") == domain or c.get("code") == domain:
                c["password_hash"] = hashed
                c.pop("password", None)
        settings["companies"] = companies
        
    settings["admin_profile"] = current_prof
    _save_settings(settings)
    safe_prof = dict(current_prof)
    safe_prof.pop("password", None)
    safe_prof.pop("password_hash", None)
    return jsonify({"success": True, "message": "Profil muvaffaqiyatli saqlandi", "profile": safe_prof})

@device_bp.route("/api/settings/avatar", methods=["POST"])
@require_auth
def upload_avatar():
    """Admin profil rasmini serverga yuklash"""
    if "avatar" not in request.files:
        return jsonify({"success": False, "error": "Rasm fayli yuborilmadi"}), 400
    file = request.files["avatar"]
    domain = _get_current_domain()
    safe_dom = re.sub(r'[^a-zA-Z0-9_-]', '', domain) or "default"
    filename = f"admin_avatar_{safe_dom}.jpg"
    save_dir = os.path.join("static", "uploads")
    os.makedirs(save_dir, exist_ok=True)
    save_path = os.path.join(save_dir, filename)
    file.save(save_path)
    
    timestamp = int(datetime.datetime.utcnow().timestamp())
    url = f"/static/uploads/{filename}?v={timestamp}"
    return jsonify({"success": True, "avatarUrl": url})

@device_bp.route("/api/settings/all", methods=["GET"])
@require_auth
def get_all_settings():
    """Faqat joriy kompaniya sozlamalarini xavfsiz (maxfiy token/parollarsiz) olish"""
    domain = _get_current_domain()
    settings = _load_settings()
    safe = {
        "devices": [
            {dk: dv for dk, dv in d.items() if dk != "password"}
            for d in (settings.get("devices") or [])
            if str(d.get("domain") or "orient-tech").strip().lower() == domain
        ],
        "departments": [
            d for d in (settings.get("departments") or [])
            if str(d.get("domain") or "orient-tech").strip().lower() == domain
        ]
    }

    # Kompaniya kesimidagi shaxsiy sozlamalar
    comp_map = settings.get("company_settings", {})
    if isinstance(comp_map, dict) and isinstance(comp_map.get(domain), dict):
        for ck, cv in comp_map[domain].items():
            if ck == "telegram_integration" and isinstance(cv, dict):
                masked = dict(cv)
                if masked.get("botToken"):
                    tok = str(masked["botToken"])
                    masked["botToken"] = f"{tok[:8]}...{tok[-4:]}" if len(tok) > 12 else "***"
                    masked["has_token"] = True
                safe[ck] = masked
            else:
                safe[ck] = cv

    # Faqat asosiy orient-tech uchun eski top-level sozlamalarga fallback
    if domain == "orient-tech":
        for legacy_key in ("company_info", "schedule_info", "permissions_matrix", "mobile_integration", "telegram_bot"):
            if legacy_key not in safe and legacy_key in settings:
                val = settings[legacy_key]
                if legacy_key == "telegram_bot" and isinstance(val, dict):
                    tb = dict(val)
                    if tb.get("bot_token"):
                        tok = str(tb["bot_token"])
                        tb["bot_token"] = f"{tok[:8]}...{tok[-4:]}" if len(tok) > 12 else "***"
                        tb["has_token"] = True
                    safe[legacy_key] = tb
                else:
                    safe[legacy_key] = val

    return jsonify({"success": True, "settings": safe, "domain": domain})

@device_bp.route("/api/settings/<key>", methods=["POST"])
@require_admin
def save_setting_key(key):
    if key in ("companies", "system_users", "admin_profile", "devices", "company_telegram", "company_settings", "departments"):
        return jsonify({"success": False, "error": "Bu kalitni to'g'ridan-to'g'ri yozish mumkin emas"}), 403
    domain = _get_current_domain()
    data = request.get_json(silent=True) or {}
    if not data and request.form:
        data = dict(request.form)
    settings = _load_settings()

    comp_map = settings.get("company_settings")
    if not isinstance(comp_map, dict):
        comp_map = {}
    comp_cfg = comp_map.get(domain)
    if not isinstance(comp_cfg, dict):
        comp_cfg = {}

    if key == "telegram_integration" and isinstance(data, dict):
        # Kompaniya Telegram botini shaxsiy company_telegram[domain] ga sinxronlash
        comp_tg_map = settings.get("company_telegram")
        if not isinstance(comp_tg_map, dict):
            comp_tg_map = {}
        existing_tg = comp_tg_map.get(domain, {}) if isinstance(comp_tg_map.get(domain), dict) else {}
        tok = str(data.get("botToken") or data.get("bot_token") or "").strip()
        if not tok or "..." in tok or "***" in tok:
            tok = existing_tg.get("bot_token", "")
        admin_cid = str(data.get("adminChatId") or "").strip()
        admin_cids = [admin_cid] if admin_cid else existing_tg.get("admin_chat_ids", [])
        comp_tg_map[domain] = {
            "enabled": bool(data.get("enabled", True)),
            "bot_token": tok,
            "bot_username": data.get("botUsername") or existing_tg.get("bot_username") or "",
            "admin_chat_ids": admin_cids,
            "notify_on_entry": bool(data.get("notifyOnEntry", False)),
        }
        settings["company_telegram"] = comp_tg_map
        data_to_save = dict(data)
        if tok:
            data_to_save["botToken"] = tok
    else:
        data_to_save = data

    comp_cfg[key] = data_to_save
    comp_map[domain] = comp_cfg
    settings["company_settings"] = comp_map
    _save_settings(settings)
    return jsonify({"success": True, "key": key, "domain": domain})


@device_bp.route("/api/company/users", methods=["GET"])
@require_admin
def get_company_system_users():
    """Faqat joriy kompaniyaga tegishli tizim foydalanuvchilari (parolsiz)"""
    domain = _get_current_domain()
    settings = _load_settings()
    sys_users = settings.get("system_users") or []
    result = []
    for u in sys_users:
        if str(u.get("domain") or "orient-tech").strip().lower() != domain:
            continue
        cleaned = {k: v for k, v in u.items() if k not in ("password", "password_hash")}
        result.append(cleaned)
    return jsonify({"success": True, "users": result, "domain": domain})


@device_bp.route("/api/company/users", methods=["POST"])
@require_admin
def create_company_system_user():
    """Joriy kompaniya ichida real login qila oladigan yangi tizim foydalanuvchisi yaratish"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or {}
    full_name = str(data.get("fullName") or data.get("full_name") or "").strip()
    username = str(data.get("username") or "").strip().lower()
    password = str(data.get("password") or "").strip()
    role = str(data.get("role") or "HR Menejer").strip()
    role_key = str(data.get("roleKey") or "hr").strip().lower()
    email = str(data.get("email") or "").strip().lower()
    department = str(data.get("department") or "Kadrlar Bo'limi").strip()
    permissions = data.get("permissions") if isinstance(data.get("permissions"), list) else ["dashboard", "xodimlar", "davomat"]

    if not full_name or not username or not password:
        return jsonify({"success": False, "error": "Ism, login va parol majburiy!"}), 400
    if len(password) < 4:
        return jsonify({"success": False, "error": "Parol kamida 4 ta belgidan iborat bo'lishi kerak"}), 400

    settings = _load_settings()
    sys_users = settings.get("system_users") or []
    for u in sys_users:
        if str(u.get("domain") or "orient-tech").strip().lower() == domain and str(u.get("username") or "").strip().lower() == username:
            return jsonify({"success": False, "error": f"'{username}' logini bu kompaniyada allaqachon mavjud"}), 409

    entry = {
        "id": f"USR-{int(time.time() * 1000)}",
        "domain": domain,
        "fullName": full_name,
        "username": username,
        "password_hash": hash_password(password),
        "role": role,
        "roleKey": role_key,
        "email": email or f"{username}@{domain}.uz",
        "avatar": data.get("avatar") or "",
        "status": "active",
        "lastLogin": "Hali kirmagan",
        "department": department,
        "permissions": permissions,
        "createdAt": now_tashkent_naive().isoformat(),
    }
    sys_users.insert(0, entry)
    settings["system_users"] = sys_users
    _save_settings(settings)
    safe_entry = {k: v for k, v in entry.items() if k != "password_hash"}
    return jsonify({"success": True, "user": safe_entry, "message": f"'{username}' foydalanuvchisi yaratildi"})


@device_bp.route("/api/company/users/<target_id>", methods=["PUT"])
@require_admin
def update_company_system_user(target_id):
    """Faqat joriy kompaniyadagi tizim foydalanuvchisini tahrirlash/bloklash"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or {}
    settings = _load_settings()
    sys_users = settings.get("system_users") or []
    t_low = str(target_id).strip().lower()

    updated_user = None
    for u in sys_users:
        if str(u.get("domain") or "orient-tech").strip().lower() != domain:
            continue
        if str(u.get("id") or "").strip().lower() == t_low or str(u.get("username") or "").strip().lower() == t_low:
            for field in ("fullName", "role", "roleKey", "email", "department", "status", "permissions"):
                if field in data and data[field] is not None:
                    u[field] = data[field]
            if data.get("password"):
                u["password_hash"] = hash_password(str(data["password"]))
                u.pop("password", None)
            updated_user = {k: v for k, v in u.items() if k not in ("password", "password_hash")}
            break

    if not updated_user:
        return jsonify({"success": False, "error": "Foydalanuvchi ushbu kompaniyada topilmadi"}), 404

    settings["system_users"] = sys_users
    _save_settings(settings)
    return jsonify({"success": True, "user": updated_user})


@device_bp.route("/api/company/users/<target_id>", methods=["DELETE"])
@require_admin
def delete_company_system_user(target_id):
    """Faqat joriy kompaniyadagi tizim foydalanuvchisini o'chirish"""
    domain = _get_current_domain()
    settings = _load_settings()
    sys_users = settings.get("system_users") or []
    t_low = str(target_id).strip().lower()

    before = len(sys_users)
    sys_users = [
        u for u in sys_users
        if not (
            str(u.get("domain") or "orient-tech").strip().lower() == domain
            and (str(u.get("id") or "").strip().lower() == t_low or str(u.get("username") or "").strip().lower() == t_low)
        )
    ]
    if len(sys_users) == before:
        return jsonify({"success": False, "error": "Foydalanuvchi ushbu kompaniyada topilmadi"}), 404

    settings["system_users"] = sys_users
    _save_settings(settings)
    return jsonify({"success": True, "message": "Foydalanuvchi o'chirildi"})

@device_bp.route("/api/company/status", methods=["GET"])
def get_company_status():
    """Joriy tashkilot hisobi holatini tekshirish (Faol / Bloklangan / Muddati o'tgan)"""
    domain = _get_current_domain()
    company = _find_company_record(domain)
    if company:
        is_blocked, reason = _is_company_blocked_or_expired(company)
        safe_comp = dict(company)
        safe_comp.pop("password", None)
        safe_comp.pop("password_hash", None)
        return jsonify({
            "success": True,
            "company": safe_comp,
            "isBlocked": is_blocked,
            "blockReason": reason
        })
    return jsonify({"success": True, "isBlocked": False, "company": None})

@device_bp.route("/api/company/info", methods=["GET"])
@require_auth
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
@require_admin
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
    new_user = {
        "username": email.split("@")[0] if email else domain,
        "domain": domain,
        "fullName": full_name,
        "phone": phone,
        "email": email,
        "password_hash": hash_password(password),
        "role": "Bosh HR Menejer (Admin)",
        "roleKey": "admin",
        "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        "permissions": ["all"],
        "createdAt": now_tashkent_naive().isoformat()
    }
    
    # settings ichida saqlash
    sys_users = settings.get("system_users", [])
    sys_users.append(new_user)
    settings["system_users"] = sys_users
    _save_settings(settings)

    token_payload = {
        "domain": domain,
        "username": new_user["username"],
        "fullName": full_name,
        "role": new_user["role"],
        "roleKey": new_user["roleKey"],
        "permissions": new_user["permissions"],
    }
    user_token = create_auth_token(token_payload)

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


@device_bp.route("/api/auth/me", methods=["GET"])
@require_auth
def auth_me():
    """Joriy token egasi va kompaniya holatini tekshirish"""
    payload = get_authenticated_payload()
    domain = _get_current_domain()
    company_rec = _find_company_record(domain)
    is_blocked, reason = _is_company_blocked_or_expired(company_rec)
    if is_blocked:
        return jsonify({"success": False, "error": reason, "isBlocked": True}), 403
    return jsonify({"success": True, "user": payload, "domain": domain})


@device_bp.route("/api/auth/login", methods=["POST"])
def auth_login():
    """Mobil va Web uchun xavfsiz universal kirish tekshiruvi"""
    data     = request.get_json(silent=True) or dict(request.form)
    domain   = (data.get("domain") or "orient-tech").strip().lower()
    username = (data.get("username") or "").strip().lower()
    password = (data.get("password") or "").strip()

    if not username or not password:
        return jsonify({"success": False, "error": "Login va parolni kiriting!"}), 400

    settings = _load_settings()
    admin_prof = settings.get("admin_profile", {})
    sys_users = settings.get("system_users", [])
    settings_changed = False

    authenticated_user = None

    # 1. Asosiy korxona (orient-tech) standart adminlari
    default_admins = {
        "admin": ("Malika Rahimova", "Bosh HR Menejer (Admin)", "admin", ["all"]),
        "admin_malika": ("Malika Rahimova", "Bosh HR Menejer (Admin)", "admin", ["all"]),
        "administrator": ("Tizim Administratori", "Super Admin", "admin", ["all"]),
        "ceo_boltabaev": ("Muhammadjon Boltabaev", "Bosh Ijrochi Direktor (CEO)", "ceo", ["dashboard", "xodimlar", "davomat", "buxgalteriya", "hisobotlar", "faceid", "sozlamalar"]),
        "buxgalter_nilufar": ("Nilufar Shokirova", "Bosh Buxgalter", "accountant", ["buxgalteriya", "davomat", "xodimlar"]),
    }

    if domain in ("orient-tech", "ecoshr", ""):
        domain = domain or "orient-tech"
        # A) admin_profile da maxsus parol o'rnatilgan bo'lsa shuni tekshirish, aks holda boshlang'ich admin123
        stored_admin_pw = admin_prof.get("password_hash") or admin_prof.get("password")
        prof_user = (admin_prof.get("username") or "").strip().lower()
        if prof_user and username == prof_user and stored_admin_pw:
            if verify_password(password, stored_admin_pw):
                if not is_hashed_password(stored_admin_pw):
                    admin_prof["password_hash"] = hash_password(password)
                    admin_prof.pop("password", None)
                    settings["admin_profile"] = admin_prof
                    settings_changed = True
                authenticated_user = {
                    "domain": "orient-tech",
                    "username": username,
                    "fullName": admin_prof.get("fullName") or "Admin",
                    "role": admin_prof.get("role") or "Bosh HR Menejer (Admin)",
                    "roleKey": admin_prof.get("roleKey") or "admin",
                    "avatar": admin_prof.get("avatar") or "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
                    "permissions": admin_prof.get("permissions") or ["all"],
                    "phone": admin_prof.get("phone", ""),
                    "email": admin_prof.get("email", "")
                }
        elif username in default_admins:
            expected_pw = stored_admin_pw if (stored_admin_pw and username in ("admin", "admin_malika", "administrator")) else "admin123"
            if verify_password(password, expected_pw):
                full_n, role_n, role_k, perms = default_admins[username]
                authenticated_user = {
                    "domain": "orient-tech",
                    "username": username,
                    "fullName": admin_prof.get("fullName") if username in ("admin", "admin_malika") and admin_prof.get("fullName") else full_n,
                    "role": role_n,
                    "roleKey": role_k,
                    "avatar": admin_prof.get("avatar") if username in ("admin", "admin_malika") and admin_prof.get("avatar") else "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
                    "permissions": perms,
                    "phone": admin_prof.get("phone", "+998 90 123-45-67"),
                    "email": admin_prof.get("email", "info@orient-tech.uz")
                }

    # 2. Saqlangan tizim foydalanuvchilari (domen bo'yicha izolyatsiyalangan)
    if not authenticated_user:
        for u in sys_users:
            u_domain = (u.get("domain") or "orient-tech").strip().lower()
            if u_domain != domain:
                continue
            if u.get("status") == "blocked":
                continue
            ident_match = (
                (u.get("username") or "").lower() == username
                or (u.get("email") or "").lower() == username
                or (u.get("phone") or "") == username
            )
            stored_pw = u.get("password_hash") or u.get("password")
            if ident_match and verify_password(password, stored_pw):
                if not is_hashed_password(stored_pw):
                    u["password_hash"] = hash_password(password)
                    u.pop("password", None)
                    settings_changed = True
                authenticated_user = {
                    "domain": u_domain,
                    "username": u.get("username"),
                    "fullName": u.get("fullName"),
                    "role": u.get("role", "Xodim"),
                    "roleKey": u.get("roleKey", "hr"),
                    "avatar": u.get("avatar", ""),
                    "permissions": u.get("permissions", ["dashboard", "davomat"]),
                    "phone": u.get("phone", ""),
                    "email": u.get("email", "")
                }
                break

    # 2.5. Ro'yxatdan o'tgan kompaniyalar (7 kunlik sinov va korporativ hisoblar)
    if not authenticated_user:
        for c in settings.get("companies", []):
            c_domain = (c.get("domain") or "").strip().lower()
            if c_domain != domain:
                continue
            ident_match = (
                (c.get("username") or "").lower() == username
                or (c.get("phone") or "") == username
            )
            stored_pw = c.get("password_hash") or c.get("password")
            if ident_match and verify_password(password, stored_pw):
                if not is_hashed_password(stored_pw):
                    c["password_hash"] = hash_password(password)
                    c.pop("password", None)
                    settings_changed = True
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

    # 3. DB dagi xodimlar tekshiruvi (faqat joriy kompaniya ichida)
    if not authenticated_user:
        db_user = User.query.filter(
            User.domain == domain,
            (User.employee_no == username) | (User.phone == username)
        ).first()
        if db_user and password == str(db_user.employee_no):
            authenticated_user = {
                "domain": domain,
                "username": db_user.employee_no,
                "fullName": db_user.name,
                "role": db_user.position or "Xodim",
                "roleKey": "employee",
                "avatar": f"/{db_user.face_image}" if db_user.face_image else "",
                "permissions": ["davomat", "profil"],
                "employee_no": db_user.employee_no
            }

    if settings_changed:
        _save_settings(settings)

    if not authenticated_user:
        return jsonify({"success": False, "error": "Kompaniya kodi, login yoki parol noto'g'ri!"}), 401

    # Kompaniya bloklangan yoki muddati o'tganligini tekshirish
    company_rec = _find_company_record(authenticated_user["domain"])
    is_blocked, block_reason = _is_company_blocked_or_expired(company_rec)
    if is_blocked:
        return jsonify({
            "success": False,
            "isBlocked": True,
            "error": block_reason
        }), 403

    token = create_auth_token({
        "domain": authenticated_user["domain"],
        "username": authenticated_user["username"],
        "roleKey": authenticated_user["roleKey"],
        "fullName": authenticated_user["fullName"],
        "permissions": authenticated_user["permissions"],
    })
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
        
    now = now_tashkent_naive()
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
        "password_hash": hash_password(password),
        "phone": phone,
        "plan": "trial_7_days",
        "employeeLimit": 50,
        "created_at": now.isoformat(),
        "trial_expires_at": trial_expires.strftime("%d.%m.%Y"),
        "trial_days": 7,
        "status": "active"
    }
    companies.append(new_company)
    settings["companies"] = companies
    _save_settings(settings)
    
    token = create_auth_token({
        "domain": domain,
        "username": username,
        "roleKey": "admin",
        "fullName": f"{company_name} (Admin)",
        "permissions": ["all"],
    })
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
@require_auth
def get_departments():
    """Bo'limlar ro'yxatini olish - Qat'iy multi-tenant"""
    domain = _get_current_domain()
    settings = _load_settings()
    deps = settings.get("departments")
    if deps is None:
        deps = [dict(d, domain="orient-tech") for d in DEFAULT_DEPARTMENTS]
        settings["departments"] = deps
        _save_settings(settings)

    comp_deps = [d for d in deps if str(d.get("domain") or "orient-tech").strip().lower() == domain]
    return jsonify({"success": True, "departments": comp_deps, "domain": domain})

@device_bp.route("/api/departments", methods=["POST"])
@require_admin
def save_department():
    """Faqat joriy kompaniya bo'limini qo'shish yoki tahrirlash"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    dep_name = str(data.get("name") or "").strip()
    if not dep_name:
        return jsonify({"success": False, "error": "Bo'lim nomi majburiy"}), 400

    settings = _load_settings()
    deps = settings.get("departments") or []

    dep_id = data.get("id")
    if dep_id:
        updated = False
        for i, d in enumerate(deps):
            if d.get("id") == dep_id and str(d.get("domain") or "orient-tech").strip().lower() == domain:
                deps[i] = {**d, **data, "id": dep_id, "domain": domain}
                updated = True
                break
        if not updated:
            return jsonify({"success": False, "error": "Bo'lim ushbu kompaniyada topilmadi"}), 404
    else:
        new_dep = {
            "id": f"dep-{int(time.time() * 1000)}",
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
    comp_deps = [d for d in deps if str(d.get("domain") or "orient-tech").strip().lower() == domain]
    return jsonify({"success": True, "departments": comp_deps, "message": "Bo'lim muvaffaqiyatli saqlandi"})

@device_bp.route("/api/departments/<dep_id>", methods=["DELETE"])
@require_admin
def delete_department(dep_id):
    """Faqat joriy kompaniya bo'limini o'chirish"""
    domain = _get_current_domain()
    settings = _load_settings()
    deps = settings.get("departments") or []
    before = len(deps)
    deps = [
        d for d in deps
        if not (d.get("id") == dep_id and str(d.get("domain") or "orient-tech").strip().lower() == domain)
    ]
    if len(deps) == before:
        return jsonify({"success": False, "error": "Bo'lim ushbu kompaniyada topilmadi"}), 404
    settings["departments"] = deps
    _save_settings(settings)
    comp_deps = [d for d in deps if str(d.get("domain") or "orient-tech").strip().lower() == domain]
    return jsonify({"success": True, "departments": comp_deps, "message": "Bo'lim o'chirildi"})

# ─────────────────────────────────────────
# DAVOMAT INTIZOM QOIDASI VA STATISTIKA
# ─────────────────────────────────────────
@device_bp.route("/api/attendance/summary", methods=["GET"])
@require_auth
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
@require_auth
def telegram_status():
    """Telegram bot holati va bog'langan foydalanuvchilar soni (kompaniya bo'yicha)"""
    domain = _get_current_domain()
    settings = _load_settings()
    comp_tg = settings.get("company_telegram", {}) if isinstance(settings.get("company_telegram"), dict) else {}
    if domain in comp_tg:
        tg_cfg = comp_tg[domain]
    elif domain == "orient-tech":
        tg_cfg = settings.get("telegram_bot", {})
    else:
        tg_cfg = {}

    bdata = {}
    if domain == "orient-tech" and os.path.exists(BOT_DATA_FILE):
        try:
            with open(BOT_DATA_FILE, "r", encoding="utf-8") as f:
                bdata = json.load(f)
        except Exception:
            pass

    users = bdata.get("users", {})
    admins = bdata.get("admins", [])
    leaves = bdata.get("leave_requests", [])

    return jsonify({
        "success": True,
        "enabled": tg_cfg.get("enabled", False if domain != "orient-tech" else True),
        "bot_username": tg_cfg.get("bot_username") or ("@ecosHR_bot" if domain == "orient-tech" else ""),
        "has_token": bool(tg_cfg.get("bot_token")),
        "connected_users_count": len(users),
        "admins_count": len(admins) or len(tg_cfg.get("admin_chat_ids", [])),
        "pending_leaves_count": len([l for l in leaves if l.get("status") == "pending"])
    })

@device_bp.route("/api/telegram/broadcast", methods=["POST"])
@require_admin
def telegram_broadcast():
    """Web yoki Mobildan faqat joriy kompaniya Telegram xodimlariga e'lon tarqatish"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    text = data.get("message") or data.get("text")
    if not text:
        return jsonify({"success": False, "error": "Xabar matni kiritilmadi"}), 400

    settings = _load_settings()
    comp_tg = settings.get("company_telegram", {}) if isinstance(settings.get("company_telegram"), dict) else {}
    tg_cfg = comp_tg.get(domain) if domain in comp_tg else (settings.get("telegram_bot", {}) if domain == "orient-tech" else {})
    token = tg_cfg.get("bot_token")
    if not token:
        return jsonify({"success": False, "error": "Kompaniyangiz uchun Telegram bot tokeni sozlanmagan"}), 400

    users = {}
    if domain == "orient-tech" and os.path.exists(BOT_DATA_FILE):
        try:
            with open(BOT_DATA_FILE, "r", encoding="utf-8") as f:
                users = json.load(f).get("users", {})
        except Exception:
            pass
    for cid in tg_cfg.get("user_chat_ids", []):
        users[str(cid)] = True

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


@device_bp.route("/api/telegram/test", methods=["POST"])
@require_admin
def telegram_test():
    """Joriy kompaniya Telegram bot tokeni va admin chat ulanishini haqiqiy tekshirish"""
    domain = _get_current_domain()
    data = request.get_json(silent=True) or {}
    settings = _load_settings()
    comp_tg = settings.get("company_telegram", {}) if isinstance(settings.get("company_telegram"), dict) else {}
    tg_cfg = comp_tg.get(domain) if domain in comp_tg else (settings.get("telegram_bot", {}) if domain == "orient-tech" else {})
    token = (data.get("botToken") or tg_cfg.get("bot_token") or "").strip()
    chat_id = str(data.get("adminChatId") or "").strip()

    if not token or "..." in token or "***" in token:
        token = tg_cfg.get("bot_token", "")

    if not token:
        return jsonify({"success": False, "error": "Kompaniyangiz uchun Telegram bot tokeni sozlanmagan!"}), 400

    import requests as req
    try:
        me_res = req.get(f"https://api.telegram.org/bot{token}/getMe", timeout=5).json()
        if not me_res.get("ok"):
            return jsonify({"success": False, "error": me_res.get("description", "Bot tokeni yaroqsiz")}), 400
        bot_username = me_res["result"].get("username", "ecosHR_bot")

        target_chats = []
        if chat_id:
            target_chats.append(chat_id)
        elif tg_cfg.get("admin_chat_ids"):
            target_chats = list(tg_cfg.get("admin_chat_ids", []))
        elif domain == "orient-tech" and os.path.exists(BOT_DATA_FILE):
            with open(BOT_DATA_FILE, "r", encoding="utf-8") as f:
                target_chats = list(json.load(f).get("admins", []))

        sent = 0
        for cid in target_chats[:5]:
            try:
                r = req.post(
                    f"https://api.telegram.org/bot{token}/sendMessage",
                    json={
                        "chat_id": cid,
                        "text": f"✅ <b>EcosHR Test Xabari</b>\n\nBot: @{bot_username}\nAloqa muvaffaqiyatli tekshirildi!",
                        "parse_mode": "HTML"
                    },
                    timeout=5
                )
                if r.status_code == 200:
                    sent += 1
            except Exception:
                pass

        return jsonify({
            "success": True,
            "bot_username": bot_username,
            "sent": sent,
            "message": f"@{bot_username} faol! {sent} ta admin chatga test xabari yuborildi." if sent > 0 else f"@{bot_username} faol (Telegram API ulandi)."
        })
    except Exception as e:
        return jsonify({"success": False, "error": f"Telegram API bilan aloqa xatosi: {e}"}), 502


# ─────────────────────────────────────────
# BILDIRISHNOMALAR (NOTIFICATIONS) ENDPOINTLARI
# ─────────────────────────────────────────
@device_bp.route("/api/notifications", methods=["GET"])
@require_auth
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
    if os.path.exists(BOT_DATA_FILE):
        try:
            with open(BOT_DATA_FILE, "r", encoding="utf-8") as f:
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
