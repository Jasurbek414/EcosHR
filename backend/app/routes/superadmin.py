import os
import json
import datetime
import uuid
from flask import Blueprint, request, jsonify
from app.utils.security import (
    create_auth_token,
    hash_password,
    is_hashed_password,
    require_superadmin,
    verify_password,
)
from app.utils.timezone import now_tashkent_naive

superadmin_bp = Blueprint("superadmin", __name__)

DATA_DIR = "data"
COMPANIES_FILE = os.path.join(DATA_DIR, "companies.json")
PAYMENTS_FILE = os.path.join(DATA_DIR, "payments.json")
LOGS_FILE = os.path.join(DATA_DIR, "superadmin_logs.json")
CONFIG_FILE = os.path.join(DATA_DIR, "superadmin_config.json")
PLANS_FILE = os.path.join(DATA_DIR, "plans.json")
APP_INFO_FILE = os.path.join(DATA_DIR, "app_info.json")

DEFAULT_PLANS = [
    {
        "id": "start",
        "key": "start",
        "name": "Start Rejasi",
        "subtitle": "Kichik jamoalar uchun",
        "monthlyFee": 1200000,
        "employeeLimit": 50,
        "description": "50 tagacha xodim ishlaydigan kichik biznes va ofislar uchun.",
        "isPopular": False,
        "features": [
            "50 tagacha xodim",
            "Face ID & Davomat tizimi",
            "Oylik tabel va kechikishlar hisobi"
        ]
    },
    {
        "id": "pro",
        "key": "pro",
        "name": "Biznes Pro",
        "subtitle": "O'rta korxonalar uchun",
        "monthlyFee": 2500000,
        "employeeLimit": 200,
        "description": "200 tagacha xodimi bo'lgan ishlab chiqarish va savdo kompaniyalari.",
        "isPopular": True,
        "features": [
            "200 tagacha xodim",
            "Face ID + GPS Mobil Ilova",
            "Buxgalteriya, KPI & Jarimalar",
            "Telegram Bot bildirishnomalari"
        ]
    },
    {
        "id": "enterprise",
        "key": "enterprise",
        "name": "Enterprise Cheksiz",
        "subtitle": "Yirik korxonalar uchun",
        "monthlyFee": 4500000,
        "employeeLimit": 1000,
        "description": "Cheksiz xodimlar, ko'p filialli korxonalar va yirik zavodlar.",
        "isPopular": False,
        "features": [
            "Cheksiz xodimlar soni",
            "Alohida ajratilgan Cloud / Server",
            "1C va ERP integratsiyasi",
            "24/7 Shaxsiy texnik muhandis"
        ]
    }
]

def _ensure_data_files():
    os.makedirs(DATA_DIR, exist_ok=True)
    
    # 1. Superadmin config
    if not os.path.exists(CONFIG_FILE):
        default_config = {
            "username": "superadmin",
            "password": "ecos2026!",
            "pin": "2026",
            "fullName": "Bosh Platforma Administratori",
            "role": "SUPER_ADMIN",
            "email": "superadmin@ecos.uz",
            "phone": "+998 71 200-00-00",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80"
        }
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(default_config, f, ensure_ascii=False, indent=2)

    # 2. Companies (Faqat haqiqiy korxona)
    if not os.path.exists(COMPANIES_FILE):
        real_count = 257
        try:
            from app.models.models import User
            real_count = User.query.count()
        except Exception:
            pass

        default_companies = [
            {
                "id": "comp-1",
                "name": "ecosHR (Orient Tech MCHJ)",
                "code": "orient-tech",
                "subdomain": "orient",
                "inn": "308761245",
                "contactPerson": "Jasurbek",
                "phone": "+998 90 123-45-67",
                "email": "info@orient-tech.uz",
                "plan": "enterprise",
                "planName": "Enterprise Cheksiz",
                "monthlyFee": 4500000,
                "employeeCount": real_count,
                "employeeLimit": 500,
                "status": "active",
                "createdAt": "2026-01-15T09:00:00Z",
                "expiresAt": "2027-01-15T23:59:59Z",
                "lastPaymentDate": "",
                "notes": "Asosiy faol korxona"
            }
        ]
        with open(COMPANIES_FILE, "w", encoding="utf-8") as f:
            json.dump(default_companies, f, ensure_ascii=False, indent=2)

    # 3. Payments (Toza / bo'sh ro'yxat)
    if not os.path.exists(PAYMENTS_FILE):
        with open(PAYMENTS_FILE, "w", encoding="utf-8") as f:
            json.dump([], f, ensure_ascii=False, indent=2)

    # 4. Logs
    if not os.path.exists(LOGS_FILE):
        default_logs = [
            {
                "id": "log-1",
                "time": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "action": "INIT",
                "title": "Superadmin platformasi ishga tushirildi",
                "details": "ecosHR Master Hub boshqaruv tizimi faol",
                "type": "info"
            }
        ]
        with open(LOGS_FILE, "w", encoding="utf-8") as f:
            json.dump(default_logs, f, ensure_ascii=False, indent=2)

    # 5. Plans (Tariflar)
    if not os.path.exists(PLANS_FILE):
        with open(PLANS_FILE, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_PLANS, f, ensure_ascii=False, indent=2)

def _read_json(path, default):
    _ensure_data_files()
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return default

def _write_json(path, data):
    _ensure_data_files()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def _add_log(action, title, details, log_type="info"):
    logs = _read_json(LOGS_FILE, [])
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    entry = {
        "id": f"log-{int(datetime.datetime.now().timestamp() * 1000)}",
        "time": now_str,
        "action": action,
        "title": title,
        "details": details,
        "type": log_type
    }
    logs.insert(0, entry)
    if len(logs) > 300:
        logs = logs[:300]
    _write_json(LOGS_FILE, logs)


# ─────────────────────────────────────────
# AUTH / SESSION
# ─────────────────────────────────────────

@superadmin_bp.route("/api/superadmin/login", methods=["POST"])
def superadmin_login():
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()
    pin = data.get("pin", "").strip()

    cfg = _read_json(CONFIG_FILE, {})
    expected_user = cfg.get("username", "superadmin")
    expected_pass = cfg.get("password", "ecos2026!")
    expected_pin = cfg.get("pin", "2026")

    # Superadmin login check (supports hashed and legacy plain password, auto-upgrades to hash)
    if username == expected_user and verify_password(password, expected_pass):
        if expected_pin and not verify_password(pin, expected_pin):
            return jsonify({"success": False, "error": "PIN-kod noto'g'ri kiritildi"}), 401

        changed = False
        if not is_hashed_password(expected_pass):
            cfg["password"] = hash_password(password)
            changed = True
        if expected_pin and not is_hashed_password(expected_pin):
            cfg["pin"] = hash_password(pin)
            changed = True
        if changed:
            _write_json(CONFIG_FILE, cfg)

        token = create_auth_token({
            "username": cfg.get("username"),
            "role": cfg.get("role", "SUPER_ADMIN"),
            "roleKey": "SUPER_ADMIN",
            "domain": "superadmin"
        })
        session_user = {
            "username": cfg.get("username"),
            "fullName": cfg.get("fullName"),
            "role": cfg.get("role", "SUPER_ADMIN"),
            "roleKey": "SUPER_ADMIN",
            "email": cfg.get("email"),
            "phone": cfg.get("phone"),
            "avatar": cfg.get("avatar"),
            "token": token,
            "loginTime": now_tashkent_naive().isoformat()
        }
        _add_log("LOGIN", "Superadmin panelga kirildi", f"Foydalanuvchi: {username}", "auth")
        return jsonify({"success": True, "token": token, "user": session_user})

    return jsonify({"success": False, "error": "Login yoki parol noto'g'ri!"}), 401


@superadmin_bp.route("/api/superadmin/profile", methods=["GET", "POST"])
@require_superadmin
def superadmin_profile():
    cfg = _read_json(CONFIG_FILE, {})
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        if "fullName" in data:
            cfg["fullName"] = data["fullName"]
        if "email" in data:
            cfg["email"] = data["email"]
        if "phone" in data:
            cfg["phone"] = data["phone"]
        if "avatar" in data:
            cfg["avatar"] = data["avatar"]
        if "newPassword" in data and str(data["newPassword"]).strip():
            cfg["password"] = hash_password(str(data["newPassword"]).strip())
        if "newPin" in data and str(data["newPin"]).strip():
            cfg["pin"] = hash_password(str(data["newPin"]).strip())
        _write_json(CONFIG_FILE, cfg)
        _add_log("PROFILE_UPDATE", "Superadmin profili yangilandi", f"{cfg.get('fullName')}", "info")
        safe_user = dict(cfg)
        safe_user.pop("password", None)
        safe_user.pop("pin", None)
        return jsonify({"success": True, "message": "Profil yangilandi", "user": safe_user})
    
    # Do not return sensitive password/pin directly
    safe_profile = dict(cfg)
    safe_profile.pop("password", None)
    safe_profile.pop("pin", None)
    return jsonify({"success": True, "profile": safe_profile})


# ─────────────────────────────────────────
# DASHBOARD OVERVIEW / STATS
# ─────────────────────────────────────────

@superadmin_bp.route("/api/superadmin/stats", methods=["GET"])
@require_superadmin
def get_stats():
    companies = _read_json(COMPANIES_FILE, [])
    payments = _read_json(PAYMENTS_FILE, [])
    
    try:
        from app.models.models import User
        real_count = User.query.count()
        for c in companies:
            if c.get("code") == "orient-tech":
                c["employeeCount"] = real_count
    except Exception:
        pass
    
    total_companies = len(companies)
    active_companies = sum(1 for c in companies if c.get("status") == "active")
    blocked_companies = sum(1 for c in companies if c.get("status") == "blocked")
    total_employees = sum(c.get("employeeCount", 0) for c in companies)
    mrr = sum(c.get("monthlyFee", 0) for c in companies if c.get("status") == "active")
    
    # Calculate expiring in next 7 days
    now = datetime.datetime.now()
    expiring_soon = 0
    for c in companies:
        if c.get("status") == "active" and c.get("expiresAt"):
            try:
                exp_date = datetime.datetime.fromisoformat(c["expiresAt"].replace("Z", "+00:00")).replace(tzinfo=None)
                days_left = (exp_date - now).days
                if 0 <= days_left <= 7:
                    expiring_soon += 1
            except Exception:
                pass

    # Total revenue collected
    total_collected = sum(p.get("amount", 0) for p in payments)

    return jsonify({
        "success": True,
        "stats": {
            "totalCompanies": total_companies,
            "activeCompanies": active_companies,
            "blockedCompanies": blocked_companies,
            "totalEmployees": total_employees,
            "mrr": mrr,
            "expiringSoon": expiring_soon,
            "totalCollected": total_collected
        }
    })


# ─────────────────────────────────────────
# COMPANIES CRUD & STATUS
# ─────────────────────────────────────────

@superadmin_bp.route("/api/superadmin/companies", methods=["GET"])
@require_superadmin
def get_companies():
    companies = _read_json(COMPANIES_FILE, [])
    try:
        from app.models.models import User
        real_count = User.query.count()
        for c in companies:
            if c.get("code") == "orient-tech":
                c["employeeCount"] = real_count
    except Exception:
        pass
    return jsonify({"success": True, "companies": companies})


@superadmin_bp.route("/api/superadmin/companies", methods=["POST"])
@require_superadmin
def create_company():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()
    if not name:
        return jsonify({"success": False, "error": "Tashkilot nomi kiritilishi shart!"}), 400

    companies = _read_json(COMPANIES_FILE, [])
    new_id = f"comp-{uuid.uuid4().hex[:6]}"
    
    # Calculate expiration default 30 days
    now = datetime.datetime.now()
    expires_at = (now + datetime.timedelta(days=30)).isoformat() + "Z"

    plan = data.get("plan", "pro")
    plan_names = {
        "start": "Start Rejasi (50 tagacha)",
        "pro": "Biznes Pro (200 tagacha)",
        "enterprise": "Enterprise Cheksiz"
    }

    company_entry = {
        "id": new_id,
        "name": name,
        "code": data.get("code") or name.lower().replace(" ", "-"),
        "subdomain": data.get("subdomain") or name.lower()[:8].replace(" ", ""),
        "inn": data.get("inn", ""),
        "contactPerson": data.get("contactPerson", ""),
        "phone": data.get("phone", ""),
        "email": data.get("email", ""),
        "plan": plan,
        "planName": plan_names.get(plan, "Biznes Pro"),
        "monthlyFee": int(data.get("monthlyFee") or (2500000 if plan == "pro" else (1200000 if plan == "start" else 4500000))),
        "employeeCount": int(data.get("employeeCount", 0)),
        "employeeLimit": int(data.get("employeeLimit") or (200 if plan == "pro" else (50 if plan == "start" else 1000))),
        "status": data.get("status", "active"),
        "createdAt": now.isoformat() + "Z",
        "expiresAt": data.get("expiresAt", expires_at),
        "lastPaymentDate": now.isoformat() + "Z",
        "notes": data.get("notes", "Yangi mijoz")
    }

    companies.insert(0, company_entry)
    _write_json(COMPANIES_FILE, companies)
    _add_log("CREATE_COMPANY", f"Yangi tashkilot qo'shildi: {name}", f"ID: {new_id} | Tarif: {company_entry['planName']}", "success")

    return jsonify({"success": True, "company": company_entry})


@superadmin_bp.route("/api/superadmin/companies/<company_id>", methods=["PUT", "POST"])
@require_superadmin
def update_company(company_id):
    data = request.get_json(silent=True) or {}
    companies = _read_json(COMPANIES_FILE, [])
    
    found = False
    for c in companies:
        if c.get("id") == company_id:
            for k, v in data.items():
                if k not in ["id", "createdAt"]:
                    c[k] = v
            found = True
            break
            
    if not found:
        return jsonify({"success": False, "error": "Tashkilot topilmadi"}), 404

    _write_json(COMPANIES_FILE, companies)
    _add_log("UPDATE_COMPANY", f"Tashkilot tahrirlandi: {data.get('name', company_id)}", f"ID: {company_id}", "info")
    return jsonify({"success": True, "message": "Tashkilot ma'lumotlari yangilandi"})


@superadmin_bp.route("/api/superadmin/companies/<company_id>/plan", methods=["POST"])
@require_superadmin
def change_company_plan(company_id):
    """Kompaniyani ma'lum bir tarifga bog'lash va oylik to'lov/kvotasini yangilash"""
    data = request.get_json(silent=True) or {}
    plan_id = data.get("plan")
    if not plan_id:
        return jsonify({"success": False, "error": "Tarif tanlanmadi"}), 400

    companies = _read_json(COMPANIES_FILE, [])
    target = next((c for c in companies if c.get("id") == company_id), None)
    if not target:
        return jsonify({"success": False, "error": "Tashkilot topilmadi"}), 404

    plans = _read_json(PLANS_FILE, DEFAULT_PLANS)
    matched_plan = next((p for p in plans if p.get("id") == plan_id), None)

    monthly_fee = data.get("monthlyFee")
    if monthly_fee is None and matched_plan:
        monthly_fee = matched_plan.get("monthlyFee", 0)

    employee_limit = data.get("employeeLimit")
    if employee_limit is None and matched_plan:
        employee_limit = matched_plan.get("employeeLimit", 50)

    old_plan = target.get("plan", "noma'lum")
    target["plan"] = plan_id
    if monthly_fee is not None:
        target["monthlyFee"] = int(monthly_fee)
    if employee_limit is not None:
        target["employeeLimit"] = int(employee_limit)

    _write_json(COMPANIES_FILE, companies)
    plan_name = matched_plan.get("name", plan_id) if matched_plan else plan_id
    _add_log(
        "PLAN_CHANGE",
        f"Tarif o'zgartirildi: {target.get('name')} -> {plan_name}",
        f"Eski: {old_plan} -> Yangi: {plan_id} ({int(monthly_fee or 0):,} so'm/oy, {employee_limit} xodim)",
        "success"
    )
    return jsonify({
        "success": True,
        "message": f"Tashkilot «{plan_name}» tarifiga muvaffaqiyatli biriktirildi",
        "company": target
    })


@superadmin_bp.route("/api/superadmin/companies/<company_id>/status", methods=["POST"])
@require_superadmin
def toggle_company_status(company_id):
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")  # "active" or "blocked"
    reason = data.get("reason", "")

    companies = _read_json(COMPANIES_FILE, [])
    target = None
    for c in companies:
        if c.get("id") == company_id:
            target = c
            if not new_status:
                new_status = "blocked" if c.get("status") == "active" else "active"
            c["status"] = new_status
            if new_status == "blocked":
                c["blockReason"] = reason or "Superadmin tomonidan vaqtincha bloklandi"
            else:
                c.pop("blockReason", None)
            break

    if not target:
        return jsonify({"success": False, "error": "Tashkilot topilmadi"}), 404

    _write_json(COMPANIES_FILE, companies)
    status_text = "BLOKLANDI 🔴" if new_status == "blocked" else "FAOL QILINDI 🟢"
    _add_log(
        "STATUS_CHANGE",
        f"{target.get('name')} {status_text}",
        f"Sabab: {reason or 'Administrator buyrug‘i'}",
        "warning" if new_status == "blocked" else "success"
    )

    return jsonify({"success": True, "status": new_status, "company": target})


@superadmin_bp.route("/api/superadmin/companies/<company_id>", methods=["DELETE"])
@require_superadmin
def delete_company(company_id):
    companies = _read_json(COMPANIES_FILE, [])
    target = next((c for c in companies if c.get("id") == company_id), None)
    if not target:
        return jsonify({"success": False, "error": "Tashkilot topilmadi"}), 404

    companies = [c for c in companies if c.get("id") != company_id]
    _write_json(COMPANIES_FILE, companies)
    _add_log("DELETE_COMPANY", f"Tashkilot o'chirildi: {target.get('name')}", f"ID: {company_id}", "danger")
    return jsonify({"success": True, "message": "Tashkilot tizimdan o'chirildi"})


# ─────────────────────────────────────────
# PAYMENTS / BILLING
# ─────────────────────────────────────────

@superadmin_bp.route("/api/superadmin/payments", methods=["GET"])
@require_superadmin
def get_payments():
    payments = _read_json(PAYMENTS_FILE, [])
    return jsonify({"success": True, "payments": payments})


@superadmin_bp.route("/api/superadmin/companies/<company_id>/payment", methods=["POST"])
@require_superadmin
def record_payment(company_id):
    data = request.get_json(silent=True) or {}
    amount = int(data.get("amount", 0))
    months = int(data.get("months", 1))
    method = data.get("method", "Bank o'tkazmasi")
    notes = data.get("notes", "Oylik obuna to'lovi")

    companies = _read_json(COMPANIES_FILE, [])
    target = next((c for c in companies if c.get("id") == company_id), None)
    if not target:
        return jsonify({"success": False, "error": "Tashkilot topilmadi"}), 404

    now = datetime.datetime.now()
    # Calculate new expiresAt: if already active and in future, add from expiresAt, else add from now
    try:
        current_exp = datetime.datetime.fromisoformat(target.get("expiresAt", "").replace("Z", "+00:00")).replace(tzinfo=None)
        base_date = current_exp if current_exp > now else now
    except Exception:
        base_date = now

    new_exp = base_date + datetime.timedelta(days=months * 30)
    target["expiresAt"] = new_exp.isoformat() + "Z"
    target["lastPaymentDate"] = now.isoformat() + "Z"
    target["status"] = "active"
    target.pop("blockReason", None)

    _write_json(COMPANIES_FILE, companies)

    # Save payment record
    payments = _read_json(PAYMENTS_FILE, [])
    pay_id = f"pay-{int(now.timestamp())}"
    inv_no = f"INV-{now.strftime('%Y')}-{uuid.uuid4().hex[:4].upper()}"
    payment_record = {
        "id": pay_id,
        "companyId": company_id,
        "companyName": target.get("name"),
        "amount": amount,
        "period": now.strftime("%Y-%m"),
        "months": months,
        "method": method,
        "invoiceNo": inv_no,
        "date": now.strftime("%Y-%m-%d %H:%M"),
        "status": "To'langan",
        "recordedBy": "Superadmin",
        "notes": notes
    }
    payments.insert(0, payment_record)
    _write_json(PAYMENTS_FILE, payments)

    _add_log(
        "PAYMENT_RECORDED",
        f"{target.get('name')} to'lovi qabul qilindi: {amount:,} so'm".replace(",", " "),
        f"Usul: {method} | Muddat: +{months} oy ({new_exp.strftime('%Y-%m-%d')} gacha uzaytirildi)",
        "success"
    )

    return jsonify({"success": True, "payment": payment_record, "company": target})


# ─────────────────────────────────────────
# AUDIT LOGS
# ─────────────────────────────────────────

@superadmin_bp.route("/api/superadmin/logs", methods=["GET"])
@require_superadmin
def get_logs():
    logs = _read_json(LOGS_FILE, [])
    return jsonify({"success": True, "logs": logs})


# ─────────────────────────────────────────
# PLANS & PRICING CRUD (TARIFLARNI TAHRIRLASH)
# ─────────────────────────────────────────

@superadmin_bp.route("/api/superadmin/plans", methods=["GET"])
@require_superadmin
def get_plans():
    plans = _read_json(PLANS_FILE, DEFAULT_PLANS)
    return jsonify({"success": True, "plans": plans})


@superadmin_bp.route("/api/superadmin/plans/<plan_id>", methods=["POST", "PUT"])
@require_superadmin
def update_plan(plan_id):
    data = request.get_json(silent=True) or {}
    plans = _read_json(PLANS_FILE, DEFAULT_PLANS)
    
    target = None
    for p in plans:
        if p.get("id") == plan_id or p.get("key") == plan_id:
            target = p
            if "name" in data and str(data["name"]).strip():
                p["name"] = str(data["name"]).strip()
            if "subtitle" in data:
                p["subtitle"] = str(data["subtitle"]).strip()
            if "monthlyFee" in data:
                p["monthlyFee"] = int(data["monthlyFee"])
            if "employeeLimit" in data:
                p["employeeLimit"] = int(data["employeeLimit"])
            if "description" in data:
                p["description"] = str(data["description"]).strip()
            if "features" in data and isinstance(data["features"], list):
                p["features"] = data["features"]
            if "isPopular" in data:
                p["isPopular"] = bool(data["isPopular"])
            break

    if not target:
        return jsonify({"success": False, "error": "Tarif topilmadi"}), 404

    _write_json(PLANS_FILE, plans)
    _add_log(
        "PLAN_UPDATED",
        f"Tarif rejasi yangilandi: {target.get('name')}",
        f"Yangi summa: {target.get('monthlyFee'):,} so'm | Limit: {target.get('employeeLimit')} xodim".replace(",", " "),
        "info"
    )
    return jsonify({"success": True, "message": "Tarif muvaffaqiyatli yangilandi", "plan": target})


@superadmin_bp.route("/api/superadmin/plans/reset", methods=["POST"])
@require_superadmin
def reset_plans():
    _write_json(PLANS_FILE, DEFAULT_PLANS)
    _add_log(
        "PLAN_RESET",
        "Tariflar standart holatiga qaytarildi",
        "Barcha tariflar boshlang'ich narx va limitlarga tiklandi",
        "warning"
    )
    return jsonify({"success": True, "plans": DEFAULT_PLANS})


# ─────────────────────────────────────────────────────────────
# ILOVA HAQIDA VA YORDAM / FAQ QISMINI BOSHQARISH
# ─────────────────────────────────────────────────────────────
@superadmin_bp.route("/api/superadmin/app-info", methods=["GET"])
@require_superadmin
def get_superadmin_app_info():
    info = _read_json(APP_INFO_FILE, {})
    return jsonify({"success": True, "app_info": info})


@superadmin_bp.route("/api/superadmin/app-info", methods=["POST", "PUT"])
@require_superadmin
def save_superadmin_app_info():
    data = request.get_json(silent=True) or {}
    current = _read_json(APP_INFO_FILE, {})
    if "about" in data:
        current["about"] = data["about"]
    if "help" in data:
        current["help"] = data["help"]
    _write_json(APP_INFO_FILE, current)
    _add_log(
        "APP_INFO_UPDATE",
        "Ilova va yordam ma'lumotlari yangilandi",
        "Superadmin mobil ilova haqidagi ma'lumotlar va yordam savollarini yangiladi",
        "info"
    )
    return jsonify({"success": True, "message": "Ilova va yordam ma'lumotlari muvaffaqiyatli saqlandi", "app_info": current})


@superadmin_bp.route("/api/superadmin/backup", methods=["POST"])
@require_superadmin
def trigger_backup():
    """Ma'lumotlar bazasi va sozlamalardan zaxira nusxa (backup) yaratish."""
    from scripts.backup_data import create_backup
    backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    archive_path = create_backup(backend_dir=backend_root)
    size_kb = round(os.path.getsize(archive_path) / 1024.0, 1)
    _add_log("BACKUP_CREATED", "Zaxira nusxa yaratildi", f"{os.path.basename(archive_path)} ({size_kb} KB)", "success")
    return jsonify({
        "success": True,
        "file": os.path.basename(archive_path),
        "size_kb": size_kb,
        "message": f"Zaxira nusxa muvaffaqiyatli yaratildi ({size_kb} KB)"
    })


