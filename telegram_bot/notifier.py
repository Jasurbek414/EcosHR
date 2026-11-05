# telegram_bot/notifier.py
import requests
import datetime
try:
    from .config import get_bot_token, DEFAULT_SHIFT_START, LATE_GRACE_MINUTES
    from .db_service import get_admin_chat_ids, find_employee_by_no
except ImportError:
    from config import get_bot_token, DEFAULT_SHIFT_START, LATE_GRACE_MINUTES
    from db_service import get_admin_chat_ids, find_employee_by_no

def send_telegram_message(chat_id, text, parse_mode="HTML", reply_markup=None):
    token = get_bot_token()
    if not token or not chat_id:
        return False
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": parse_mode
    }
    if reply_markup:
        payload["reply_markup"] = reply_markup
    try:
        resp = requests.post(url, json=payload, timeout=4)
        return resp.status_code == 200
    except Exception as e:
        print(f"Telegram notification error: {e}")
        return False

def notify_admins_event(log_data):
    """
    Hikvision Face ID o'tish logi kelganda adminlarga bildirishnoma yuborish.
    Ayniqsa kechikish bo'lganda ogohlantiradi.
    """
    token = get_bot_token()
    if not token:
        return

    admin_ids = get_admin_chat_ids()
    if not admin_ids:
        return

    emp_no = log_data.get("employee_no", "")
    name = log_data.get("name", "Noma'lum")
    time_str = log_data.get("event_time", "")

    try:
        dt = datetime.datetime.fromisoformat(time_str.replace("Z", ""))
    except Exception:
        dt = datetime.datetime.now()

    shift_h, shift_m = map(int, DEFAULT_SHIFT_START.split(":"))
    shift_start = dt.replace(hour=shift_h, minute=shift_m, second=0, microsecond=0)

    is_late = False
    late_mins = 0
    if dt > shift_start:
        diff = int((dt - shift_start).total_seconds() / 60.0)
        if diff > LATE_GRACE_MINUTES:
            is_late = True
            late_mins = diff

    # Xodim ma'lumotlari
    emp = find_employee_by_no(emp_no)
    dept = emp.get("department") if emp else "Umumiy"

    if is_late:
        msg = (
            "🚨 <b>FACE ID: KECH QOLISH QAYD ETILDI!</b>\n\n"
            f"👤 Xodim: <b>{name}</b> (<code>{emp_no}</code>)\n"
            f"🏢 Bo'lim: <b>{dept}</b>\n"
            f"⏰ Kelgan vaqti: <b>{dt.strftime('%H:%M:%S')}</b>\n"
            f"⚠️ <b>Kechikish: {late_mins} daqiqa!</b>\n"
            f"📅 Sana: {dt.strftime('%d.%m.%Y')}"
        )
    else:
        msg = (
            "✅ <b>FACE ID: ISHGA KELDI</b>\n\n"
            f"👤 Xodim: <b>{name}</b> (<code>{emp_no}</code>)\n"
            f"🏢 Bo'lim: <b>{dept}</b>\n"
            f"⏰ Vaqt: <b>{dt.strftime('%H:%M:%S')}</b> (O'z vaqtida)\n"
            f"📅 Sana: {dt.strftime('%d.%m.%Y')}"
        )

    for admin_id in admin_ids:
        send_telegram_message(admin_id, msg)
