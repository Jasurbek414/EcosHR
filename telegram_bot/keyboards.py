# telegram_bot/keyboards.py
from telebot.types import ReplyKeyboardMarkup, KeyboardButton, InlineKeyboardMarkup, InlineKeyboardButton
try:
    from .languages import get_text
except ImportError:
    from languages import get_text

def get_contact_keyboard(lang="uz"):
    markup = ReplyKeyboardMarkup(resize_keyboard=True, one_time_keyboard=True)
    btn_contact = KeyboardButton("📱 Telefon raqam orqali kirish", request_contact=True)
    btn_trial = KeyboardButton("🏢 7 kunlik bepul sinov hisobi")
    btn_code = KeyboardButton("🔑 Xodim ID orqali kirish")
    btn_lang = KeyboardButton("🌐 Tilni o'zgartirish")
    markup.row(btn_contact)
    markup.row(btn_trial)
    markup.row(btn_code, btn_lang)
    return markup

def get_cancel_keyboard(lang="uz"):
    markup = ReplyKeyboardMarkup(resize_keyboard=True)
    markup.row(KeyboardButton("❌ Bekor qilish"))
    return markup

def get_employee_menu(lang="uz"):
    markup = ReplyKeyboardMarkup(resize_keyboard=True)
    markup.row(
        KeyboardButton("⏱ Bugungi davomatim"),
        KeyboardButton("📅 Oylik davomat (Tabel)")
    )
    markup.row(
        KeyboardButton("💰 Oylik hisob-kitob"),
        KeyboardButton("👤 Mening profilim")
    )
    markup.row(
        KeyboardButton("📝 Ta'til / Javob arizasi"),
        KeyboardButton("📲 Mobil ilovani yuklab olish")
    )
    markup.row(
        KeyboardButton("🌐 Tilni o'zgartirish")
    )
    return markup

def get_admin_menu(lang="uz"):
    markup = ReplyKeyboardMarkup(resize_keyboard=True)
    markup.row(
        KeyboardButton("📊 Davomat monitoringi"),
        KeyboardButton("👥 Xodimlar ro'yxati")
    )
    markup.row(
        KeyboardButton("📑 Excel Davomat Tabeli"),
        KeyboardButton("💳 Excel Maosh Vedomosti")
    )
    markup.row(
        KeyboardButton("📡 Face ID terminallar"),
        KeyboardButton("📢 Xodimlarga e'lon")
    )
    markup.row(
        KeyboardButton("🏢 Kompaniya ma'lumotlari"),
        KeyboardButton("📲 Mobil ilovani yuklab olish")
    )
    markup.row(
        KeyboardButton("👤 Xodim ko'rinishiga o'tish"),
        KeyboardButton("🌐 Tilni o'zgartirish")
    )
    return markup

def get_admin_inline_menu(lang="uz"):
    markup = InlineKeyboardMarkup()
    markup.row(
        InlineKeyboardButton("📊 Davomat monitoringi", callback_data="admin_today"),
        InlineKeyboardButton("👥 Xodimlar ro'yxati", callback_data="admin_employees")
    )
    markup.row(
        InlineKeyboardButton("📑 Excel Davomat Tabeli", callback_data="admin_tabel"),
        InlineKeyboardButton("💳 Excel Maosh Vedomosti", callback_data="admin_payroll")
    )
    markup.row(
        InlineKeyboardButton("📡 Face ID terminallar", callback_data="admin_faceid"),
        InlineKeyboardButton("📢 Xodimlarga e'lon", callback_data="admin_broadcast")
    )
    markup.row(
        InlineKeyboardButton("🏢 Kompaniya ma'lumotlari", callback_data="admin_company"),
        InlineKeyboardButton("🌐 Web Platforma ↗️", url="https://hr.ecos.uz")
    )
    markup.row(
        InlineKeyboardButton("📲 Mobil ilovani yuklab olish ↗️", url="https://hr.ecos.uz/static/uploads/ecosHR.apk"),
        InlineKeyboardButton("🌐 Tilni o'zgartirish", callback_data="menu_lang")
    )
    markup.row(
        InlineKeyboardButton("👤 Xodim ko'rinishiga o'tish", callback_data="switch_to_emp"),
        InlineKeyboardButton("🔄 Yangilash", callback_data="admin_refresh")
    )
    return markup

def get_employee_inline_menu(lang="uz", is_admin=False):
    markup = InlineKeyboardMarkup()
    markup.row(
        InlineKeyboardButton("⏱ Bugungi davomatim", callback_data="emp_today"),
        InlineKeyboardButton("📅 Oylik davomat (Tabel)", callback_data="emp_month")
    )
    markup.row(
        InlineKeyboardButton("💰 Oylik hisob-kitob", callback_data="emp_payroll"),
        InlineKeyboardButton("👤 Mening profilim", callback_data="emp_profile")
    )
    markup.row(
        InlineKeyboardButton("📝 Ta'til / Javob arizasi", callback_data="emp_leave"),
        InlineKeyboardButton("📲 Mobil ilova (APK) ↗️", url="https://hr.ecos.uz/static/uploads/ecosHR.apk")
    )
    markup.row(
        InlineKeyboardButton("🌐 Web Platforma ↗️", url="https://hr.ecos.uz"),
        InlineKeyboardButton("🌐 Tilni tanlash", callback_data="menu_lang")
    )
    if is_admin:
        markup.row(
            InlineKeyboardButton("⚡ Admin boshqaruv paneli", callback_data="switch_to_admin")
        )
    return markup

def get_back_inline(to="admin"):
    markup = InlineKeyboardMarkup()
    target_data = "switch_to_admin" if to == "admin" else "switch_to_emp"
    markup.row(
        InlineKeyboardButton("🔙 Asosiy Menyu", callback_data=target_data)
    )
    return markup

def get_language_inline():
    markup = InlineKeyboardMarkup()
    markup.row(
        InlineKeyboardButton("🇺🇿 O'zbekcha (Lotin)", callback_data="lang_uz"),
        InlineKeyboardButton("🇺🇿 Ўзбекча (Кирилл)", callback_data="lang_kr")
    )
    markup.row(
        InlineKeyboardButton("🇷🇺 Русский", callback_data="lang_ru"),
        InlineKeyboardButton("🇬🇧 English", callback_data="lang_en")
    )
    return markup

def get_month_selection_inline(action_prefix="tabel"):
    import datetime
    now = datetime.datetime.now()
    curr_month = now.month
    prev_month = 12 if curr_month == 1 else curr_month - 1
    prev_year = now.year - 1 if curr_month == 1 else now.year

    from .excel_service import MONTH_NAMES_UZ
    markup = InlineKeyboardMarkup()
    markup.row(
        InlineKeyboardButton(f"📅 Joriy oy ({MONTH_NAMES_UZ[curr_month]})", callback_data=f"{action_prefix}_{now.year}_{curr_month}"),
        InlineKeyboardButton(f"⏮ O'tgan oy ({MONTH_NAMES_UZ[prev_month]})", callback_data=f"{action_prefix}_{prev_year}_{prev_month}")
    )
    return markup

def get_leave_decision_inline(request_id):
    markup = InlineKeyboardMarkup()
    markup.row(
        InlineKeyboardButton("✅ Ma'qullash", callback_data=f"leave_approve_{request_id}"),
        InlineKeyboardButton("❌ Rad etish", callback_data=f"leave_reject_{request_id}")
    )
    return markup
