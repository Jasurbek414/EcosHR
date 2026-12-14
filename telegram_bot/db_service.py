import os
import json
import sqlite3
import datetime
try:
    from .config import DB_PATH, SETTINGS_PATH, BOT_DATA_PATH, DEFAULT_SHIFT_START, LATE_GRACE_MINUTES
except ImportError:
    from config import DB_PATH, SETTINGS_PATH, BOT_DATA_PATH, DEFAULT_SHIFT_START, LATE_GRACE_MINUTES

def _load_bot_data():
    if os.path.exists(BOT_DATA_PATH):
        try:
            with open(BOT_DATA_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {
        "users": {},         # chat_id: { "emp_no": ..., "role": "admin"|"employee", "lang": "uz", "name": ... }
        "admins": [],        # [chat_id, ...]
        "leave_requests": [] # [{ "id": 1, "chat_id": ..., "emp_no": ..., "name": ..., "text": ..., "status": "pending", "date": ... }]
    }

def _save_bot_data(data):
    try:
        os.makedirs(os.path.dirname(BOT_DATA_PATH), exist_ok=True)
        with open(BOT_DATA_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"Error saving bot data: {e}")

def get_db_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# ─────────────────────────────────────────
# FOYDALANUVCHILARNI BOSHQARISH
# ─────────────────────────────────────────
def get_user_session(chat_id):
    chat_id_str = str(chat_id)
    data = _load_bot_data()
    return data.get("users", {}).get(chat_id_str)

def set_user_session(chat_id, session_data):
    chat_id_str = str(chat_id)
    data = _load_bot_data()
    if "users" not in data:
        data["users"] = {}
    if chat_id_str not in data["users"]:
        data["users"][chat_id_str] = {"lang": "uz", "role": "employee"}
    data["users"][chat_id_str].update(session_data)
    _save_bot_data(data)

def set_user_language(chat_id, lang):
    chat_id_str = str(chat_id)
    data = _load_bot_data()
    if chat_id_str not in data["users"]:
        data["users"][chat_id_str] = {}
    data["users"][chat_id_str]["lang"] = lang
    _save_bot_data(data)

def get_user_language(chat_id):
    session = get_user_session(chat_id)
    if session and "lang" in session:
        return session["lang"]
    return "uz"

def add_admin_chat_id(chat_id):
    chat_id_int = int(chat_id)
    data = _load_bot_data()
    if chat_id_int not in data.get("admins", []):
        if "admins" not in data:
            data["admins"] = []
        data["admins"].append(chat_id_int)
        _save_bot_data(data)

def get_admin_chat_ids():
    data = _load_bot_data()
    return data.get("admins", [])

# ─────────────────────────────────────────
# BAZADAGI XODIMLAR VA ADMINDAN QIDIRISH
# ─────────────────────────────────────────
def clean_phone(phone_str):
    if not phone_str:
        return ""
    import re
    return re.sub(r'[^0-9]', '', str(phone_str))

def find_employee_by_phone(phone):
    cleaned = clean_phone(phone)
    if not cleaned:
        return None
    # Oxirgi 9 ta raqam (901234567) bo'yicha solishtiramiz
    sub_phone = cleaned[-9:] if len(cleaned) >= 9 else cleaned

    # 1. Kompaniyalar ro'yxatidan qidirish (Sinov muddati / Trial kompaniyalar)
    if os.path.exists(SETTINGS_PATH):
        try:
            with open(SETTINGS_PATH, "r", encoding="utf-8") as f:
                settings = json.load(f)
                companies = settings.get("companies", [])
                for comp in companies:
                    c_phone = clean_phone(comp.get("phone", ""))
                    if c_phone and sub_phone in c_phone:
                        return {
                            "is_admin": True,
                            "employee_no": comp.get("username", "admin").upper(),
                            "name": f"{comp.get('name')} (Admin)",
                            "department": "Rahbariyat",
                            "position": "Administrator",
                            "phone": comp.get("phone", ""),
                            "salary": 12000000,
                            "domain": comp.get("domain", "orient-tech"),
                            "company_name": comp.get("name")
                        }

                admin_prof = settings.get("admin_profile", {})
                admin_phone = clean_phone(admin_prof.get("phone", ""))
                if admin_phone and sub_phone in admin_phone:
                    return {
                        "is_admin": True,
                        "employee_no": "ADMIN",
                        "name": admin_prof.get("fullName", "Jasurbek (Bosh Admin)"),
                        "department": admin_prof.get("department", "Boshqaruv"),
                        "position": admin_prof.get("role", "Bosh HR Menejer"),
                        "phone": admin_prof.get("phone", ""),
                        "salary": 15000000,
                        "domain": admin_prof.get("domain", "orient-tech"),
                        "company_name": "Orient Tech"
                    }
        except Exception:
            pass

    # 2. Xodimlar bazasidan tekshiruv (users jadvali)
    conn = get_db_connection()
    try:
        users = conn.execute("SELECT * FROM users WHERE is_active = 1").fetchall()
        for u in users:
            u_dict = dict(u)
            u_phone = clean_phone(u_dict.get("phone", ""))
            if u_phone and sub_phone in u_phone:
                return {
                    "is_admin": False,
                    "employee_no": u_dict["employee_no"],
                    "name": u_dict["name"],
                    "department": u_dict.get("department") or "Umumiy",
                    "position": u_dict.get("position") or "Xodim",
                    "phone": u_dict.get("phone") or phone,
                    "salary": u_dict.get("salary") or 4500000,
                    "domain": u_dict.get("domain", "orient-tech")
                }
    finally:
        conn.close()

    return None

def find_employee_by_no(emp_no):
    emp_no_str = str(emp_no).strip()
    # 1. Admin kodi tekshiruvi
    if emp_no_str.lower() in ["admin", "001", "jasurbek"]:
        return {
            "is_admin": True,
            "employee_no": "ADMIN",
            "name": "Jasurbek (Bosh Admin)",
            "department": "Inson Resurslari Boshqarmasi",
            "position": "Bosh HR Menejer",
            "phone": "+998 90 123-45-67",
            "salary": 15000000,
            "domain": "orient-tech",
            "company_name": "Orient Tech"
        }

    # 2. Xodimlar bazasidan
    conn = get_db_connection()
    try:
        row = conn.execute("SELECT * FROM users WHERE employee_no = ? AND is_active = 1", (emp_no_str,)).fetchone()
        if row:
            u = dict(row)
            return {
                "is_admin": False,
                "employee_no": u["employee_no"],
                "name": u["name"],
                "department": u.get("department") or "Umumiy",
                "position": u.get("position") or "Xodim",
                "phone": u.get("phone") or "",
                "salary": u.get("salary") or 4500000,
                "domain": u.get("domain", "orient-tech")
            }
    finally:
        conn.close()
    return None

def get_all_employees(domain="orient-tech"):
    conn = get_db_connection()
    try:
        rows = conn.execute("SELECT * FROM users WHERE domain = ? AND is_active = 1 ORDER BY name ASC", (domain,)).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()

# ─────────────────────────────────────────
# DAVOMAT STATISTIKASI VA QOIDALAR
# Qoida: Erta kelish qo'shimcha vaqt hisoblanmaydi! 09:00 dan hisoblanadi.
# ─────────────────────────────────────────
def get_employee_today_attendance(employee_no):
    today_str = datetime.date.today().strftime("%Y-%m-%d")
    conn = get_db_connection()
    try:
        logs = conn.execute(
            "SELECT * FROM access_logs WHERE employee_no = ? AND event_type != 'heartbeat' AND event_time LIKE ? ORDER BY event_time ASC",
            (str(employee_no), f"{today_str}%")
        ).fetchall()
        
        if not logs:
            return None

        times = []
        for l in logs:
            t_str = l["event_time"]
            try:
                times.append(datetime.datetime.fromisoformat(t_str.replace("Z", "")))
            except Exception:
                pass

        if not times:
            return None

        first_in = times[0]
        last_out = times[-1] if len(times) > 1 else first_in

        # Ish vaqti boshlanishi: 09:00
        shift_h, shift_m = map(int, DEFAULT_SHIFT_START.split(":"))
        shift_start = first_in.replace(hour=shift_h, minute=shift_m, second=0, microsecond=0)

        # Erta kelgan bo'lsa 09:00 dan hisoblanadi
        if first_in <= shift_start:
            effective_in = shift_start
            late_min = 0
            is_late = False
        else:
            effective_in = first_in
            diff = (first_in - shift_start).total_seconds() / 60.0
            late_min = int(diff)
            is_late = late_min > LATE_GRACE_MINUTES

        worked_mins = max(0, int((last_out - effective_in).total_seconds() / 60.0))

        return {
            "date": today_str,
            "actual_in": first_in.strftime("%H:%M:%S"),
            "actual_out": last_out.strftime("%H:%M:%S") if len(times) > 1 else "Hali chiqmagan",
            "worked_hours": round(worked_mins / 60.0, 1),
            "worked_minutes": worked_mins,
            "late_minutes": late_min,
            "is_late": is_late,
            "status": "⚠️ Kech qolgan" if is_late else "✅ Vaqtida kelgan"
        }
    finally:
        conn.close()

def get_today_summary_for_admin(domain="orient-tech"):
    today_str = datetime.date.today().strftime("%Y-%m-%d")
    all_employees = get_all_employees(domain)
    total_count = len(all_employees)

    conn = get_db_connection()
    try:
        # Bugungi barcha haqiqiy loglar (shu kompaniya bo'yicha)
        logs = conn.execute(
            "SELECT employee_no, name, event_time FROM access_logs WHERE domain = ? AND event_type != 'heartbeat' AND event_time LIKE ? ORDER BY event_time ASC",
            (domain, f"{today_str}%")
        ).fetchall()

        emp_logs = {}
        for l in logs:
            emp = l["employee_no"]
            if emp not in emp_logs:
                emp_logs[emp] = {"name": l["name"], "times": []}
            try:
                emp_logs[emp]["times"].append(datetime.datetime.fromisoformat(l["event_time"].replace("Z", "")))
            except Exception:
                pass

        shift_h, shift_m = map(int, DEFAULT_SHIFT_START.split(":"))
        present_count = len(emp_logs)
        late_list = []

        for emp_no, data in emp_logs.items():
            first_in = data["times"][0]
            shift_start = first_in.replace(hour=shift_h, minute=shift_m, second=0, microsecond=0)
            if first_in > shift_start:
                late_diff = int((first_in - shift_start).total_seconds() / 60.0)
                if late_diff > LATE_GRACE_MINUTES:
                    late_list.append({
                        "emp_no": emp_no,
                        "name": data["name"],
                        "time": first_in.strftime("%H:%M"),
                        "late_min": late_diff
                    })

        absent_count = max(0, total_count - present_count)

        return {
            "date": today_str,
            "total": total_count,
            "present": present_count,
            "late": len(late_list),
            "absent": absent_count,
            "late_list": late_list
        }
    finally:
        conn.close()

def get_monthly_summary(employee_no, year=None, month=None):
    now = datetime.datetime.now()
    year = year or now.year
    month = month or now.month
    month_prefix = f"{year:04d}-{month:02d}"

    conn = get_db_connection()
    try:
        logs = conn.execute(
            "SELECT * FROM access_logs WHERE employee_no = ? AND event_type != 'heartbeat' AND event_time LIKE ? ORDER BY event_time ASC",
            (str(employee_no), f"{month_prefix}%")
        ).fetchall()

        # Kunlar bo'yicha guruhlash
        days_map = {}
        for l in logs:
            try:
                dt = datetime.datetime.fromisoformat(l["event_time"].replace("Z", ""))
                date_key = dt.strftime("%Y-%m-%d")
                if date_key not in days_map:
                    days_map[date_key] = []
                days_map[date_key].append(dt)
            except Exception:
                pass

        shift_h, shift_m = map(int, DEFAULT_SHIFT_START.split(":"))
        total_worked_mins = 0
        total_late_mins = 0
        late_days = []

        for date_key, times in days_map.items():
            first_in = times[0]
            last_out = times[-1] if len(times) > 1 else first_in
            shift_start = first_in.replace(hour=shift_h, minute=shift_m, second=0, microsecond=0)

            if first_in <= shift_start:
                effective_in = shift_start
                late_diff = 0
            else:
                effective_in = first_in
                diff = int((first_in - shift_start).total_seconds() / 60.0)
                late_diff = diff if diff > LATE_GRACE_MINUTES else 0

            if late_diff > 0:
                total_late_mins += late_diff
                late_days.append({
                    "date": date_key,
                    "time": first_in.strftime("%H:%M"),
                    "late_min": late_diff
                })

            worked = max(0, int((last_out - effective_in).total_seconds() / 60.0))
            total_worked_mins += worked

        work_days = len(days_map)
        discipline = round(max(0, 100 - (len(late_days) * 5)), 1) if work_days > 0 else 100

        return {
            "work_days": work_days,
            "total_hours": round(total_worked_mins / 60.0, 1),
            "total_late_min": total_late_mins,
            "late_days_count": len(late_days),
            "late_days": late_days,
            "discipline_rate": discipline
        }
    finally:
        conn.close()

def calculate_payroll_data(emp_data, year=None, month=None):
    now = datetime.datetime.now()
    year = year or now.year
    month = month or now.month
    
    emp_no = emp_data["employee_no"]
    base_salary = float(emp_data.get("salary") or 4500000)

    summary = get_monthly_summary(emp_no, year, month)
    work_days = summary["work_days"]
    late_mins = summary["total_late_min"]

    # Standart bir oyda 22 ish kuni
    STANDARD_DAYS = 22
    earned_base = (base_salary / STANDARD_DAYS) * min(STANDARD_DAYS, max(1, work_days))

    # KPI bonus: 10% agar kechikishlar kam bo'lsa
    if late_mins == 0 and work_days >= 15:
        kpi_bonus = base_salary * 0.15
    elif late_mins <= 30 and work_days >= 10:
        kpi_bonus = base_salary * 0.08
    else:
        kpi_bonus = 0.0

    # Kechikish jarimasi: har bir kech qolingan daqiqa uchun 1,500 so'm
    penalty = late_mins * 1500

    net_salary = max(0, earned_base + kpi_bonus - penalty)

    return {
        "base_salary": f"{int(base_salary):,}".replace(",", " "),
        "earned_base": f"{int(earned_base):,}".replace(",", " "),
        "work_days": work_days,
        "kpi_bonus": f"{int(kpi_bonus):,}".replace(",", " "),
        "penalty": f"{int(penalty):,}".replace(",", " "),
        "late_min": late_mins,
        "net_salary": f"{int(net_salary):,}".replace(",", " ")
    }

def get_terminal_status(domain="orient-tech"):
    settings = {}
    if os.path.exists(SETTINGS_PATH):
        try:
            with open(SETTINGS_PATH, "r", encoding="utf-8") as f:
                settings = json.load(f)
        except Exception:
            pass

    devices = settings.get("devices", [])
    comp_devices = [d for d in devices if d.get("domain", "orient-tech") == domain]

    if not comp_devices:
        return {
            "has_devices": False,
            "devices": [],
            "domain": domain
        }

    conn = get_db_connection()
    try:
        last_log = conn.execute("SELECT * FROM access_logs WHERE domain = ? ORDER BY id DESC LIMIT 1", (domain,)).fetchone()
        is_online = False
        last_seen_str = "Kuzatilmagan"
        if last_log and last_log["event_time"]:
            try:
                dt = datetime.datetime.fromisoformat(last_log["event_time"].replace("Z", ""))
                tashkent_now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5))).replace(tzinfo=None)
                diff = abs((tashkent_now - dt).total_seconds())
                is_online = diff < 120
                last_seen_str = dt.strftime("%Y-%m-%d %H:%M:%S")
            except Exception:
                is_online = False
                last_seen_str = "Hozirgina"

        for i, dev in enumerate(comp_devices):
            if i == 0:
                dev["isOnline"] = is_online
                dev["last_seen"] = last_seen_str

        return {
            "has_devices": True,
            "devices": comp_devices,
            "domain": domain,
            "status": "🟢 ONLINE (Aloqada)" if is_online else "🔴 OFFLINE",
            "last_seen": last_seen_str
        }
    finally:
        conn.close()

def save_leave_request(chat_id, emp_no, emp_name, text):
    data = _load_bot_data()
    req_id = len(data.get("leave_requests", [])) + 1
    new_req = {
        "id": req_id,
        "chat_id": chat_id,
        "emp_no": emp_no,
        "name": emp_name,
        "text": text,
        "status": "pending",
        "created_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    }
    if "leave_requests" not in data:
        data["leave_requests"] = []
    data["leave_requests"].append(new_req)
    _save_bot_data(data)
    return new_req
