
def _slugify(text):
    tr = {
        'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z',
        'и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r',
        'с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh',
        'ъ':'','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'o','ғ':'g','қ':'q','ҳ':'h'
    }
    t = text.lower()
    out = []
    for ch in t:
        out.append(tr.get(ch, ch))
    res = "".join(out)
    res = re.sub(r'[^a-z0-9]+', '-', res).strip('-')
    return res if res else "kompaniya"

# telegram_bot/bot.py
import os
import re
import datetime
import telebot
from telebot.types import Message, CallbackQuery, ReplyKeyboardRemove

try:
    from .config import get_bot_token, APK_PATH, get_settings, save_settings
    from .languages import get_text
    from .db_service import (
        get_user_session, set_user_session, set_user_language, get_user_language,
        add_admin_chat_id, get_admin_chat_ids, find_employee_by_phone, find_employee_by_no,
        get_all_employees, get_employee_today_attendance, get_today_summary_for_admin,
        get_monthly_summary, calculate_payroll_data, get_terminal_status, save_leave_request, _load_bot_data
    )
    from .excel_service import generate_attendance_excel, generate_payroll_excel, MONTH_NAMES_UZ
    from .keyboards import (
        get_contact_keyboard, get_cancel_keyboard, get_employee_menu, get_admin_menu,
        get_admin_inline_menu, get_employee_inline_menu, get_back_inline,
        get_language_inline, get_month_selection_inline, get_leave_decision_inline
    )
except ImportError:
    from config import get_bot_token, APK_PATH, get_settings, save_settings
    from languages import get_text
    from db_service import (
        get_user_session, set_user_session, set_user_language, get_user_language,
        add_admin_chat_id, get_admin_chat_ids, find_employee_by_phone, find_employee_by_no,
        get_all_employees, get_employee_today_attendance, get_today_summary_for_admin,
        get_monthly_summary, calculate_payroll_data, get_terminal_status, save_leave_request, _load_bot_data
    )
    from excel_service import generate_attendance_excel, generate_payroll_excel, MONTH_NAMES_UZ
    from keyboards import (
        get_contact_keyboard, get_cancel_keyboard, get_employee_menu, get_admin_menu,
        get_admin_inline_menu, get_employee_inline_menu, get_back_inline,
        get_language_inline, get_month_selection_inline, get_leave_decision_inline
    )

# Foydalanuvchi holatlari (FSM)
USER_STATES = {} # chat_id: state_name
TRIAL_DATA = {} # chat_id: dict
import re
import datetime


def create_bot(token=None):

    def complete_trial_registration(chat_id, phone):
        c_info = TRIAL_DATA.get(chat_id, {})
        c_name = c_info.get("company", "Kompaniya").strip()
        u_name = c_info.get("user", "admin").strip().lower()
        p_word = c_info.get("pass", "123456").strip()

        domain = _slugify(c_name)
        if not domain or len(domain) < 2:
            domain = f"comp-{int(datetime.datetime.utcnow().timestamp()) % 10000}"

        settings = get_settings()
        companies = settings.get("companies", [])
        existing = [c.get("domain") for c in companies]
        orig_domain = domain
        idx = 1
        while domain in existing or domain in ["admin", "api", "static", "ecos"]:
            domain = f"{orig_domain}-{idx}"
            idx += 1

        now = datetime.datetime.utcnow()
        trial_expires = now + datetime.timedelta(days=7)
        expires_str = trial_expires.strftime("%d.%m.%Y")

        new_c = {
            "id": f"comp_{int(now.timestamp())}",
            "name": c_name,
            "domain": domain,
            "username": u_name,
            "password": p_word,
            "phone": phone,
            "plan": "trial_7_days",
            "created_at": now.isoformat(),
            "trial_expires_at": expires_str,
            "trial_days": 7,
            "status": "active"
        }
        companies.append(new_c)
        settings["companies"] = companies
        save_settings(settings)

        USER_STATES.pop(chat_id, None)
        TRIAL_DATA.pop(chat_id, None)

        # Foydalanuvchini admin sifatida botga biriktirish
        set_user_session(chat_id, {
            "emp_no": u_name.upper(),
            "role": "admin",
            "name": f"{c_name} (Admin)",
            "dept": "Boshqaruv",
            "phone": phone,
            "domain": domain,
            "company_name": c_name
        })
        add_admin_chat_id(chat_id)

        congrats = (
            "🎉 <b>TABRIKLAYMIZ! 7 KUNLIK SINOV HISOBINGIZ OCHILDI!</b>\n\n"
            f"🏢 <b>Kompaniya nomi:</b> {c_name}\n"
            f"🌐 <b>Kompaniya kodi (domen):</b> <code>{domain}</code>\n"
            f"👤 <b>Login:</b> <code>{u_name}</code>\n"
            f"🔑 <b>Parol:</b> <code>{p_word}</code>\n"
            f"⏳ <b>Sinov muddati:</b> 7 kun (Amal qilish sanasi: <b>{expires_str}</b> gacha)\n\n"
            "━━━━━━━━━━━━━━━━━━━━━\n"
            "🌐 <b>1. Web orqali kirish (Kompyuter / Brauzer):</b>\n"
            "👉 <a href='https://hr.ecos.uz'>https://hr.ecos.uz</a>\n"
            f"<i>(Kompaniya kodi: <code>{domain}</code>, Login: <code>{u_name}</code>, Parol: <code>{p_word}</code>)</i>\n\n"
            "📱 <b>2. Mobil ilova orqali kirish (Android):</b>\n"
            "👉 <a href='https://hr.ecos.uz/static/uploads/ecosHR.apk'>EcosHR Mobil Ilovasini yuklab olish</a>\n"
            f"<i>(Mobil ilovadagi Kompaniya kodi maydoniga <code>{domain}</code> deb yozasiz)</i>\n\n"
            "💡 <i>Web va Mobil ilovadan ushbu ma'lumotlar bilan darhol kirishingiz mumkin!</i>"
        )
        try:
            bot.send_message(chat_id, "Tizim sozlandi ✅", reply_markup=ReplyKeyboardRemove())
        except Exception:
            pass
        bot.send_message(chat_id, congrats, reply_markup=get_admin_inline_menu("uz"))

    bot_token = token or get_bot_token()
    if not bot_token:
        raise ValueError("Bot token kiritilmagan! Iltimos, config yoki settings.json da bot_token ni sozlang.")
    
    bot = telebot.TeleBot(bot_token, parse_mode="HTML")

    # ─────────────────────────────────────────
    # /start buyrug'i
    # ─────────────────────────────────────────
    @bot.message_handler(commands=["start"])
    def cmd_start(message: Message):
        chat_id = message.chat.id
        session = get_user_session(chat_id)
        lang = get_user_language(chat_id)

        if session and session.get("emp_no"):
            role = session.get("role", "employee")
            name = session.get("name", "Xodim")
            text = get_text("welcome", lang, name=name)
            try:
                rm = bot.send_message(chat_id, "🔄 Menyuni yuklash...", reply_markup=ReplyKeyboardRemove())
                bot.delete_message(chat_id, rm.message_id)
            except Exception:
                pass

            if role == "admin":
                text += "\n\n" + get_text("admin_welcome", lang, name=name)
                bot.send_message(chat_id, text, reply_markup=get_admin_inline_menu(lang))
            else:
                bot.send_message(chat_id, text, reply_markup=get_employee_inline_menu(lang))
        else:
            first_name = message.from_user.first_name or "Foydalanuvchi"
            welcome_msg = get_text("welcome", lang, name=first_name) + "\n\n" + get_text("ask_contact", lang)
            bot.send_message(chat_id, welcome_msg, reply_markup=get_contact_keyboard(lang))

    
    # ─────────────────────────────────────────
    # /trial va /register (7 KUNLIK SINOV HISOBI OCHISH)
    # ─────────────────────────────────────────
    @bot.message_handler(commands=["trial", "register"])
    def cmd_trial(message: Message):
        chat_id = message.chat.id
        USER_STATES[chat_id] = "trial_company"
        TRIAL_DATA[chat_id] = {}
        bot.send_message(
            chat_id,
            "🏢 <b>EcosHR — 7 Kunlik Bepul Sinov Hisobi</b>\n\n"
            "Iltimos, kompaniyangiz yoki tashkilotingiz nomini kiriting:\n"
            "<i>(Masalan: Akfa Medline yoki Orient Group)</i>"
        )

    # ─────────────────────────────────────────
    # /help va /status buyruqlari
    # ─────────────────────────────────────────
    @bot.message_handler(commands=["help"])
    def cmd_help(message: Message):
        chat_id = message.chat.id
        lang = get_user_language(chat_id)
        help_text = (
            "📖 <b>ecosHR Telegram Bot Qo'llanmasi:</b>\n\n"
            "🔹 <b>Xodimlar uchun:</b>\n"
            "• ⏱ Bugungi davomat — Birinchi Face ID orqali kirish va chiqish vaqtlari\n"
            "• 📅 Oylik davomat (Tabel) — Ishlangan kunlar, soatlar va kechikishlar\n"
            "• 💰 Oylik hisob-kitob — Oklad, KPI bonus va jarimalar hisoboti\n"
            "• 👤 Mening profilim — Tizimdagi lavozim va bo'lim ma'lumotlari\n"
            "• 📝 Ta'til / Javob arizasi — HR menejeriga to'g'ridan-to'g'ri ariza yuborish\n"
            "• 📲 Mobil ilovani yuklab olish — ecosHR Android APK faylini olish\n\n"
            "🔹 <b>Admin & HR Menejerlar uchun:</b>\n"
            "• 📊 Bugungi monitoring — Real-time barcha kelganlar va kechikkanlar\n"
            "• 👥 Xodimlar ro'yxati — Bo'limlar kesimida to'liq tarkib\n"
            "• 📑 Excel Davomat Tabeli — Oylik tabelni .xlsx shaklida yuklab olish\n"
            "• 💳 Excel Maosh Vedomosti — Oylik hisob-kitobni .xlsx shaklida olish\n"
            "• 📡 Face ID holati — Terminal online/offline statusini tekshirish\n"
            "• 📢 Xodimlarga e'lon — Barcha bot foydalanuvchilariga xabar jo'natish\n\n"
            "🔑 <i>Admin rejimiga o'tish uchun: /admin</i>"
        )
        bot.send_message(chat_id, help_text)

    # ─────────────────────────────────────────
    # /admin buyrug'i
    # ─────────────────────────────────────────
    @bot.message_handler(commands=["admin"])
    def cmd_admin(message: Message):
        chat_id = message.chat.id
        session = get_user_session(chat_id)
        lang = get_user_language(chat_id)

        if session and session.get("role") == "admin":
            try:
                rm = bot.send_message(chat_id, "⚡️ Boshqaruv paneli yuklanmoqda...", reply_markup=ReplyKeyboardRemove())
                bot.delete_message(chat_id, rm.message_id)
            except Exception:
                pass
            bot.send_message(chat_id, "⚡️ Siz allaqachon Admin rejimidasiz.", reply_markup=get_admin_inline_menu(lang))
            return

        USER_STATES[chat_id] = "waiting_admin_password"
        bot.send_message(chat_id, "🔐 Iltimos, Administrator parolini kiriting:")

    # ─────────────────────────────────────────
    # KONTAKT (TELEFON RAQAM) BILAN AVTORIZATSIYA
    # ─────────────────────────────────────────
    @bot.message_handler(content_types=["contact"])
    def handle_contact(message: Message):
        chat_id = message.chat.id
        phone = message.contact.phone_number
        if USER_STATES.get(chat_id) == "trial_phone":
            complete_trial_registration(chat_id, phone)
            return

        chat_id = message.chat.id
        phone = message.contact.phone_number
        lang = get_user_language(chat_id)

        user_info = find_employee_by_phone(phone)
        if user_info:
            is_admin = user_info["is_admin"]
            name = user_info["name"]
            dept = user_info["department"]
            emp_no = user_info["employee_no"]

            role = "admin" if is_admin else "employee"
            set_user_session(chat_id, {
                "emp_no": emp_no,
                "role": role,
                "name": name,
                "dept": dept,
                "phone": phone
            })

            try:
                rm = bot.send_message(chat_id, "✅ Tizimga muvaffaqiyatli ulandingiz!", reply_markup=ReplyKeyboardRemove())
                bot.delete_message(chat_id, rm.message_id)
            except Exception:
                pass

            if is_admin:
                add_admin_chat_id(chat_id)
                msg = get_text("admin_welcome", lang, name=name)
                bot.send_message(chat_id, msg, reply_markup=get_admin_inline_menu(lang))
            else:
                msg = get_text("contact_linked", lang, name=name, dept=dept)
                bot.send_message(chat_id, msg, reply_markup=get_employee_inline_menu(lang))
        else:
            bot.send_message(
                chat_id,
                get_text("contact_not_found", lang),
                reply_markup=get_contact_keyboard(lang)
            )

    # ─────────────────────────────────────────
    # MATNLI XABARLAR VA MENULAR BOSHQARUVI
    # ─────────────────────────────────────────
    @bot.message_handler(content_types=["text"])
    def handle_text(message: Message):
        chat_id = message.chat.id
        text = message.text.strip()
        lang = get_user_language(chat_id)
        session = get_user_session(chat_id) or {}
        state = USER_STATES.get(chat_id)

        
        # 0. Bekor qilish (Cancel)
        if text in ["❌ Bekor qilish", "/cancel", "Bekor qilish"]:
            USER_STATES.pop(chat_id, None)
            TRIAL_DATA.pop(chat_id, None)
            if session.get("role") == "admin":
                bot.send_message(chat_id, "Amal bekor qilindi.", reply_markup=get_admin_inline_menu(lang))
            elif session.get("emp_no"):
                bot.send_message(chat_id, "Amal bekor qilindi.", reply_markup=get_employee_inline_menu(lang))
            else:
                bot.send_message(chat_id, "Amal bekor qilindi.", reply_markup=get_contact_keyboard(lang))
            return

        # Yangi 7 kunlik sinov hisobi ochish
        if text in ["🏢 7 kunlik bepul sinov hisobi", "🏢 7 kunlik bepul sinov ochish", "7 kunlik bepul sinov", "/trial", "/register"]:
            USER_STATES[chat_id] = "trial_company"
            TRIAL_DATA[chat_id] = {}
            bot.send_message(
                chat_id,
                "🏢 <b>EcosHR — 7 Kunlik Bepul Sinov Hisobi</b>\n\n"
                "Iltimos, kompaniyangiz yoki tashkilotingiz nomini kiriting:\n"
                "<i>(Masalan: Akfa Medline yoki Orient Group)</i>",
                reply_markup=get_cancel_keyboard(lang)
            )
            return

        if state == "trial_company":
            TRIAL_DATA[chat_id] = {"company": text}
            USER_STATES[chat_id] = "trial_user"
            bot.send_message(
                chat_id,
                f"✅ Kompaniya: <b>{text}</b>\n\n"
                "👤 Tizimga kirish uchun Administrator logini kiriting:\n"
                "<i>(Masalan: <code>admin</code> yoki o'z ismingiz)</i>",
                reply_markup=get_cancel_keyboard(lang)
            )
            return

        if state == "trial_user":
            TRIAL_DATA[chat_id]["user"] = text.lower().strip()
            USER_STATES[chat_id] = "trial_pass"
            bot.send_message(
                chat_id,
                f"✅ Login: <code>{text.lower().strip()}</code>\n\n"
                "🔑 Tizimga kirish uchun maxfiy parol kiriting:\n"
                "<i>(Kamida 4 ta belgi)</i>",
                reply_markup=get_cancel_keyboard(lang)
            )
            return

        if state == "trial_pass":
            TRIAL_DATA[chat_id]["pass"] = text.strip()
            USER_STATES[chat_id] = "trial_phone"
            bot.send_message(
                chat_id,
                "✅ Parol saqlandi.\n\n"
                "📞 Aloqa uchun telefon raqamingizni yozing:\n"
                "<i>(Masalan: <code>+998901234567</code>)</i>",
                reply_markup=get_cancel_keyboard(lang)
            )
            return

        if state == "trial_phone":
            complete_trial_registration(chat_id, text.strip())
            return

        # 1. State: Admin paroli tekshiruvi
        if state == "waiting_admin_password":
            if text in ["admin123", "admin", "123456", "Ecos2026!"]:
                USER_STATES.pop(chat_id, None)
                add_admin_chat_id(chat_id)
                set_user_session(chat_id, {
                    "emp_no": "ADMIN",
                    "role": "admin",
                    "name": "Jasurbek (Bosh Admin)",
                    "dept": "Inson Resurslari Boshqarmasi"
                })
                bot.send_message(
                    chat_id,
                    "✅ Parol tasdiqlandi! Admin paneli faollashdi.",
                    reply_markup=get_admin_inline_menu(lang)
                )
            else:
                bot.send_message(chat_id, "❌ Noto'g'ri parol! Qaytadan urinib ko'ring yoki /start bosing.")
            return

        # 2. State: Xodim ID kiritish
        if state == "waiting_emp_code":
            USER_STATES.pop(chat_id, None)
            emp = find_employee_by_no(text)
            if emp:
                role = "admin" if emp["is_admin"] else "employee"
                set_user_session(chat_id, {
                    "emp_no": emp["employee_no"],
                    "role": role,
                    "name": emp["name"],
                    "dept": emp["department"]
                })
                if emp["is_admin"]:
                    add_admin_chat_id(chat_id)
                    bot.send_message(
                        chat_id,
                        get_text("admin_welcome", lang, name=emp["name"]),
                        reply_markup=get_admin_inline_menu(lang)
                    )
                else:
                    bot.send_message(
                        chat_id,
                        f"✅ Xush kelibsiz, <b>{emp['name']}</b>!\n🏢 Bo'lim: <b>{emp['department']}</b>",
                        reply_markup=get_employee_inline_menu(lang)
                    )
            else:
                bot.send_message(
                    chat_id,
                    "❌ Bunday ID raqamli xodim topilmadi. Qaytadan urinib ko'ring:",
                    reply_markup=get_contact_keyboard(lang)
                )
            return

        # 3. State: Ta'til arizasi yozish
        if state == "waiting_leave_reason":
            USER_STATES.pop(chat_id, None)
            emp_no = session.get("emp_no", "Noma'lum")
            name = session.get("name", "Xodim")
            req = save_leave_request(chat_id, emp_no, name, text)
            bot.send_message(chat_id, get_text("leave_submitted", lang), reply_markup=get_employee_inline_menu(lang))

            # Adminlarga xabar jo'natish
            admin_ids = get_admin_chat_ids()
            admin_msg = (
                "📝 <b>YANGI JAVOB / TA'TIL ARIZASI</b>\n\n"
                f"👤 Xodim: <b>{name}</b> (<code>{emp_no}</code>)\n"
                f"🏢 Bo'lim: <b>{session.get('dept', 'Umumiy')}</b>\n"
                f"💬 Ariza matni: <i>«{text}»</i>\n"
                f"🕒 Vaqt: {req['created_at']}"
            )
            for aid in admin_ids:
                try:
                    bot.send_message(aid, admin_msg, reply_markup=get_leave_decision_inline(req["id"]))
                except Exception:
                    pass
            return

        # 4. State: E'lon matnini yuborish (Admin)
        if state == "waiting_broadcast_text":
            USER_STATES.pop(chat_id, None)
                        # Barcha bot foydalanuvchilariga xabar tarqatish
            bot_data = _load_bot_data()
            all_users = bot_data.get("users", {})

            count = 0
            for cid_str in all_users.keys():
                try:
                    bot.send_message(
                        int(cid_str),
                        f"📢 <b>KORXONA MA'MURIYATIDAN E'LON:</b>\n\n{text}"
                    )
                    count += 1
                except Exception:
                    pass

            bot.send_message(
                chat_id,
                get_text("broadcast_success", lang, count=count),
                reply_markup=get_admin_inline_menu(lang)
            )
            return

        # ─────────────────────────────────────────
        # TUGMALARNI QAYTA ISHLASH
        # ─────────────────────────────────────────
        # Login ID tugmasi
        if text == get_text("btn_login_code", lang) or text in ["🔑 Xodim ID orqali kirish", "🔑 Войти по ID сотрудника"]:
            USER_STATES[chat_id] = "waiting_emp_code"
            bot.send_message(chat_id, get_text("enter_emp_code", lang))
            return

        # Tilni o'zgartirish
        if text in [get_text("menu_lang", lang), "🌐 Tilni o'zgartirish", "🌐 Изменить язык", "🌐 Change Language"]:
            bot.send_message(chat_id, get_text("select_lang", lang), reply_markup=get_language_inline())
            return

        # Mobil ilovani yuklab olish (APK)
        if text in [get_text("menu_apk", lang), "📲 Mobil ilovani yuklab olish", "📲 Скачать мобильное приложение", "📲 Download Mobile App"]:
            caption = get_text("apk_caption", lang)
            apk_sent = False
            if os.path.exists(APK_PATH):
                try:
                    with open(APK_PATH, "rb") as apk_file:
                        bot.send_document(chat_id, apk_file, caption=caption, visible_file_name="ecosHR-v2.7.apk")
                    apk_sent = True
                except Exception as e:
                    print(f"Error sending local APK: {e}")
            if not apk_sent:
                link_text = (
                    f"{caption}\n\n"
                    "🔗 <b>To'g'ridan-to'g'ri yuklab olish havolasi:</b>\n"
                    "https://hr.ecos.uz/static/uploads/ecosHR.apk"
                )
                bot.send_message(chat_id, link_text)
            return

        # ─── XODIM MENULARI ───
        # Bugungi davomat
        if text in [get_text("menu_today", lang), "⏱ Bugungi davomatim", "⏱ Моя посещаемость сегодня"]:
            emp_no = session.get("emp_no")
            name = session.get("name", "Xodim")
            if not emp_no:
                bot.send_message(chat_id, "Iltimos, avval kontaktingizni yuboring.", reply_markup=get_contact_keyboard(lang))
                return

            res = get_employee_today_attendance(emp_no)
            if res:
                msg = get_text(
                    "today_attendance", lang,
                    date=res["date"],
                    name=name,
                    actual_in=res["actual_in"],
                    actual_out=res["actual_out"],
                    hours=res["worked_hours"],
                    minutes=res["worked_minutes"],
                    late=f"{res['late_minutes']} daqiqa" if res["is_late"] else "Kechikish yo'q (O'z vaqtida)",
                    status=res["status"]
                )
            else:
                msg = f"⏱ <b>Bugungi davomat:</b>\n\n👤 Xodim: <b>{name}</b>\n❌ Bugun hali Face ID terminalidan o'tish qayd etilmagan."
            bot.send_message(chat_id, msg)
            return

        # Oylik davomat (Tabel)
        if text in [get_text("menu_month", lang), "📅 Oylik davomat (Tabel)", "📅 Табель за месяц"]:
            emp_no = session.get("emp_no")
            name = session.get("name", "Xodim")
            if not emp_no:
                bot.send_message(chat_id, "Iltimos, avval kontaktingizni yuboring.", reply_markup=get_contact_keyboard(lang))
                return

            import datetime
            now = datetime.datetime.now()
            month_name = MONTH_NAMES_UZ[now.month]
            summary = get_monthly_summary(emp_no)

            late_detail_str = ""
            if summary["late_days"]:
                late_detail_str = "<b>Kech qolingan kunlar:</b>\n"
                for ld in summary["late_days"][:5]:
                    late_detail_str += f"  • {ld['date']} ({ld['time']}) — {ld['late_min']} daqiqa\n"

            msg = get_text(
                "month_attendance", lang,
                month_name=month_name,
                name=name,
                emp_no=emp_no,
                dept=session.get("dept", "Umumiy"),
                work_days=summary["work_days"],
                total_hours=summary["total_hours"],
                total_late_min=summary["total_late_min"],
                late_days_count=summary["late_days_count"],
                late_days_detail=late_detail_str,
                discipline_rate=summary["discipline_rate"]
            )
            bot.send_message(chat_id, msg)
            return

        # Oylik hisob-kitob (Maosh)
        if text in [get_text("menu_payroll", lang), "💰 Oylik hisob-kitob", "💰 Расчёт заработной платы"]:
            emp_no = session.get("emp_no")
            if not emp_no:
                bot.send_message(chat_id, "Iltimos, avval kontaktingizni yuboring.", reply_markup=get_contact_keyboard(lang))
                return

            emp_data = find_employee_by_no(emp_no) or {"employee_no": emp_no, "salary": 4500000}
            now = datetime.datetime.now()
            month_name = MONTH_NAMES_UZ[now.month]
            p = calculate_payroll_data(emp_data)

            msg = get_text(
                "payroll_breakdown", lang,
                month_name=month_name,
                name=session.get("name", "Xodim"),
                base_salary=p["base_salary"],
                work_days=p["work_days"],
                kpi_bonus=p["kpi_bonus"],
                penalty=p["penalty"],
                late_min=p["late_min"],
                net_salary=p["net_salary"]
            )
            bot.send_message(chat_id, msg)
            return

        # Mening profilim
        if text in [get_text("menu_profile", lang), "👤 Mening profilim", "👤 Мой профиль"]:
            emp_no = session.get("emp_no")
            if not emp_no:
                bot.send_message(chat_id, "Iltimos, avval kontaktingizni yuboring.", reply_markup=get_contact_keyboard(lang))
                return

            emp = find_employee_by_no(emp_no) or {}
            msg = get_text(
                "profile_title", lang,
                emp_no=emp_no,
                name=session.get("name", emp.get("name", "Xodim")),
                dept=session.get("dept", emp.get("department", "Umumiy")),
                pos=emp.get("position", "Mutaxassis"),
                phone=session.get("phone", emp.get("phone", "Kiritilmagan")),
                salary=f"{int(emp.get('salary', 4500000)):,}".replace(",", " ")
            )
            bot.send_message(chat_id, msg)
            return

        # Ta'til / Javob arizasi
        if text in [get_text("menu_leave", lang), "📝 Ta'til / Javob arizasi", "📝 Заявление на отпуск / отгул"]:
            USER_STATES[chat_id] = "waiting_leave_reason"
            bot.send_message(chat_id, get_text("leave_prompt", lang))
            return

        # ─── ADMIN MENULARI ───
        # Bugungi monitoring
        if text in [get_text("admin_menu_today", lang), "📊 Davomat monitoringi", "📊 Bugungi davomat monitoringi", "📊 Мониторинг за сегодня"]:
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Kompaniya")
            res = get_today_summary_for_admin(domain)
            import datetime
            late_str = ""
            if res["late_list"]:
                for l in res["late_list"]:
                    late_str += f"  • <b>{l['name']}</b> ({l['emp_no']}) — {l['time']} (+{l['late_min']} daqiqa)\n"
            else:
                late_str = "<i>Bugun kech qolganlar yo'q, hamma o'z vaqtida kelgan!</i>"

            msg = (
                f"📊 <b>BUGUNGI MONITORING</b> (🏢 <b>{company_name}</b>)\n\n"
                f"📅 Sana: <b>{res['date']}</b>\n"
                f"👥 Jami xodimlar: <b>{res['total']} ta</b>\n"
                f"✅ Ishga kelganlar: <b>{res['present']} ta</b>\n"
                f"⚠️ Kech qolganlar: <b>{res['late']} ta</b>\n"
                f"❌ Kelmaganlar: <b>{res['absent']} ta</b>\n\n"
                f"🟢 <b>Kech qolganlar tafsiloti:</b>\n{late_str}"
            )
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("admin"))
            return

        # Xodimlar ro'yxati
        if text in [get_text("admin_menu_employees", lang), "👥 Xodimlar ro'yxati", "👥 Список сотрудников"]:
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Kompaniya")
            employees = get_all_employees(domain)
            if not employees:
                bot.send_message(
                    chat_id,
                    f"👥 <b>{company_name}</b> tizimida hali xodimlar mavjud emas.\n\n"
                    "Web platforma yoki mobil ilovadan yangi xodimlarni biriktirishingiz mumkin.",
                    reply_markup=get_back_inline("admin")
                )
                return

            text_list = f"👥 <b>{company_name} XODIMLARI RO'YXATI ({len(employees)} ta):</b>\n\n"
            for i, e in enumerate(employees, 1):
                dept = e.get("department") or "Umumiy"
                phone = e.get("phone") or "—"
                text_list += f"{i}. <b>{e['name']}</b> (ID: <code>{e['employee_no']}</code>)\n   🏢 {dept} | 📞 {phone}\n"

            bot.send_message(chat_id, text_list, reply_markup=get_back_inline("admin"))
            return

        # Excel Davomat Tabeli
        if text in [get_text("admin_menu_excel_tabel", lang), "📑 Excel Davomat Tabeli", "📑 Табель посещаемости (Excel)"]:
            bot.send_message(
                chat_id,
                "📑 <b>Davomat tabelini qaysi oy uchun yuklab olmoqchisiz?</b>",
                reply_markup=get_month_selection_inline(action_prefix="tabel")
            )
            return

        # Excel Maosh Vedomosti
        if text in [get_text("admin_menu_excel_payroll", lang), "💳 Excel Maosh Vedomosti", "💳 Расчётная ведомость (Excel)"]:
            bot.send_message(
                chat_id,
                "💳 <b>Ish haqi vedomostini qaysi oy uchun yuklab olmoqchisiz?</b>",
                reply_markup=get_month_selection_inline(action_prefix="payroll")
            )
            return

        # Face ID Terminallar holati (Multi-tenant)
        if text in [get_text("admin_menu_faceid", lang), "📡 Face ID terminallar", "📡 Face ID Terminal holati", "📡 Статус терминала Face ID"]:
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Kompaniya")
            st = get_terminal_status(domain)

            if not st.get("has_devices"):
                msg = (
                    f"📡 <b>FACE ID TERMINALLARI</b> (🏢 <b>{company_name}</b>)\n\n"
                    "⚠️ <i>Sizning kompaniyangizga hali Face ID terminal ulanmagan.</i>\n\n"
                    "⚙️ <b>Qurilmani ulash parametrlari:</b>\n"
                    "🌐 <b>Server manzili:</b> <code>hr.ecos.uz</code>\n"
                    "🔌 <b>Server porti (ISUP):</b> <code>7660</code>\n"
                    f"🏢 <b>Kompaniya domeni:</b> <code>{domain}</code>\n"
                    "🔑 <b>Qurilma protokoli:</b> Hikvision ISUP 5.0 (EHome)\n\n"
                    "💡 <i>Terminalni sozlagach, ushbu menyuda uning onlayn holati ko'rinadi.</i>"
                )
            else:
                devs = st.get("devices", [])
                msg = f"📡 <b>FACE ID TERMINALLARI ({company_name})</b>\n\n"
                for i, d in enumerate(devs, 1):
                    icon = "🟢" if d.get("isOnline") else "🔴"
                    mode_val = d.get("direction_mode", "both")
                    mode_uz = "Universal (Kirish va Chiqish)" if mode_val == "both" else ("Faqat Kirish" if mode_val == "entry" else "Faqat Chiqish")
                    status_uz = "ONLAYN (Aloqada)" if d.get("isOnline") else "OFLAYN"
                    msg += (
                        f"{i}. {icon} <b>{d.get('name', 'Terminal')}</b>\n"
                        f"   📟 Model: <code>{d.get('model', 'Hikvision')}</code>\n"
                        f"   📍 Joylashuv: {d.get('location', 'Asosiy kirish')}\n"
                        f"   🔄 Rejim: <b>{mode_uz}</b>\n"
                        f"   📡 Holat: <b>{status_uz}</b>\n"
                        f"   🌐 IP: <code>{d.get('ipAddress', '192.168.1.100')}</code>\n"
                        f"   🕒 So'nggi aloqa: <i>{d.get('last_seen') or 'Kuzatilmagan'}</i>\n\n"
                    )
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("admin"))
            return

        # Kompaniya ma'lumotlari
        if text in ["🏢 Kompaniya ma'lumotlari", "Kompaniya ma'lumotlari", "/company"]:
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Orient Tech")
            settings = get_settings()
            comp_info = None
            for c in settings.get("companies", []):
                if c.get("domain") == domain:
                    comp_info = c
                    break

            exp_str = comp_info.get("trial_expires_at", "Doimiy") if comp_info else "Doimiy korporativ"
            phone_str = comp_info.get("phone", session.get("phone", "+998 90 123-45-67")) if comp_info else "+998 90 123-45-67"
            u_str = comp_info.get("username", session.get("emp_no", "admin")) if comp_info else "admin"

            info_msg = (
                f"🏢 <b>KOMPANIYA VA HISOB MA'LUMOTLARI</b>\n\n"
                f"🏢 <b>Nomi:</b> {company_name}\n"
                f"🌐 <b>Kompaniya kodi (domen):</b> <code>{domain}</code>\n"
                f"👤 <b>Administrator login:</b> <code>{u_str}</code>\n"
                f"📞 <b>Aloqa telefoni:</b> <code>{phone_str}</code>\n"
                f"⏳ <b>Tarif / Sinov muddati:</b> 7 kunlik sinov (Tugash sanasi: <b>{exp_str}</b>)\n\n"
                "━━━━━━━━━━━━━━━━━━━━━\n"
                "🌐 <b>Web platforma:</b> https://hr.ecos.uz\n"
                "📱 <b>Mobil ilova (APK):</b> https://hr.ecos.uz/static/uploads/ecosHR.apk\n\n"
                "💡 <i>Web va Mobil ilovaga yuqoridagi Domen, Login va Parol bilan kirasiz.</i>"
            )
            bot.send_message(chat_id, info_msg, reply_markup=get_back_inline("admin"))
            return

        # Xodimlarga e'lon yuborish
        if text in [get_text("admin_menu_broadcast", lang), "📢 Xodimlarga e'lon", "📢 Объявление сотрудникам"]:
            USER_STATES[chat_id] = "waiting_broadcast_text"
            bot.send_message(chat_id, get_text("broadcast_prompt", lang), reply_markup=get_cancel_keyboard(lang))
            return

        # Xodim rejimiga o'tish
        if text in [get_text("admin_menu_switch_user", lang), "👤 Xodim ko'rinishiga o'tish", "👤 Режим сотрудника"]:
            bot.send_message(
                chat_id,
                "👤 Xodim interfeysiga o'tildi. Qaytib admin panelga o'tish uchun /admin buyrug'ini yuboring.",
                reply_markup=get_employee_inline_menu(lang, is_admin=True)
            )
            return

        # Agar hech bir shartga tushmasa
        bot.send_message(chat_id, "Kerakli bo'limni tanlash uchun quyidagi menyudan foydalaning:")

    # ─────────────────────────────────────────
    # INLINE CALLBACK TUGMALARNI QAYTA ISHLASH
    # ─────────────────────────────────────────
    @bot.callback_query_handler(func=lambda call: True)
    def handle_callback(call: CallbackQuery):
        chat_id = call.message.chat.id
        data = call.data

        # 1. Til tanlash
        if data.startswith("lang_"):
            new_lang = data.split("_")[1]
            set_user_language(chat_id, new_lang)
            session = get_user_session(chat_id) or {}
            role = session.get("role", "employee")
            bot.answer_callback_query(call.id, "✅ Til o'zgartirildi!")
            
            if role == "admin":
                menu = get_admin_inline_menu(new_lang)
            else:
                menu = get_employee_inline_menu(new_lang)
            bot.send_message(chat_id, "🇺🇿 Til muvaffaqiyatli tanlandi / Язык успешно выбран!", reply_markup=menu)
            return

        session = get_user_session(chat_id) or {}
        lang = get_user_language(chat_id)

        # Admin: Bugungi monitoring
        if data == "admin_today":
            bot.answer_callback_query(call.id)
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Orient Tech")
            res = get_today_summary_for_admin(domain)
            late_str = ""
            if res["late_list"]:
                for l in res["late_list"]:
                    late_str += f"  • <b>{l['name']}</b> ({l['emp_no']}) — {l['time']} (+{l['late_min']} daqiqa)\n"
            else:
                late_str = "<i>Bugun kech qolganlar yo'q, hamma o'z vaqtida kelgan!</i>"

            msg = (
                f"📊 <b>BUGUNGI MONITORING</b> (🏢 <b>{company_name}</b>)\n\n"
                f"📅 Sana: <b>{res['date']}</b>\n"
                f"👥 Jami xodimlar: <b>{res['total']} ta</b>\n"
                f"✅ Ishga kelganlar: <b>{res['present']} ta</b>\n"
                f"⚠️ Kech qolganlar: <b>{res['late']} ta</b>\n"
                f"❌ Kelmaganlar: <b>{res['absent']} ta</b>\n\n"
                f"🟢 <b>Kech qolganlar tafsiloti:</b>\n{late_str}"
            )
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("admin"))
            return

        # Admin: Xodimlar ro'yxati
        if data == "admin_employees":
            bot.answer_callback_query(call.id)
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Kompaniya")
            employees = get_all_employees(domain)
            if not employees:
                bot.send_message(
                    chat_id,
                    f"👥 <b>{company_name}</b> tizimida hali xodimlar mavjud emas.\n\n"
                    "Web platforma yoki mobil ilovadan yangi xodimlarni biriktirishingiz mumkin.",
                    reply_markup=get_back_inline("admin")
                )
                return

            text_list = f"👥 <b>{company_name} XODIMLARI RO'YXATI ({len(employees)} ta):</b>\n\n"
            for i, e in enumerate(employees, 1):
                dept = e.get("department") or "Umumiy"
                phone = e.get("phone") or "—"
                text_list += f"{i}. <b>{e['name']}</b> (ID: <code>{e['employee_no']}</code>)\n   🏢 {dept} | 📞 {phone}\n"

            bot.send_message(chat_id, text_list, reply_markup=get_back_inline("admin"))
            return

        # Admin: Excel Tabel
        if data == "admin_tabel":
            bot.answer_callback_query(call.id)
            bot.send_message(
                chat_id,
                "📑 <b>Davomat tabelini qaysi oy uchun yuklab olmoqchisiz?</b>",
                reply_markup=get_month_selection_inline(action_prefix="tabel")
            )
            return

        # Admin: Excel Payroll
        if data == "admin_payroll":
            bot.answer_callback_query(call.id)
            bot.send_message(
                chat_id,
                "💳 <b>Ish haqi vedomostini qaysi oy uchun yuklab olmoqchisiz?</b>",
                reply_markup=get_month_selection_inline(action_prefix="payroll")
            )
            return

        # Admin: Face ID
        if data == "admin_faceid":
            bot.answer_callback_query(call.id)
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Kompaniya")
            st = get_terminal_status(domain)

            if not st.get("has_devices"):
                msg = (
                    f"📡 <b>FACE ID TERMINALLARI</b> (🏢 <b>{company_name}</b>)\n\n"
                    "⚠️ <i>Sizning kompaniyangizga hali Face ID terminal ulanmagan.</i>\n\n"
                    "⚙️ <b>Qurilmani ulash parametrlari:</b>\n"
                    "🌐 <b>Server manzili:</b> <code>hr.ecos.uz</code>\n"
                    "🔌 <b>Server porti (ISUP):</b> <code>7660</code>\n"
                    f"🏢 <b>Kompaniya domeni:</b> <code>{domain}</code>\n"
                    "🔑 <b>Qurilma protokoli:</b> Hikvision ISUP 5.0 (EHome)\n\n"
                    "💡 <i>Terminalni sozlagach, ushbu menyuda uning onlayn holati ko'rinadi.</i>"
                )
            else:
                devs = st.get("devices", [])
                msg = f"📡 <b>FACE ID TERMINALLARI ({company_name})</b>\n\n"
                for i, d in enumerate(devs, 1):
                    icon = "🟢" if d.get("isOnline") else "🔴"
                    mode_val = d.get("direction_mode", "both")
                    mode_uz = "Universal (Kirish va Chiqish)" if mode_val == "both" else ("Faqat Kirish" if mode_val == "entry" else "Faqat Chiqish")
                    status_uz = "ONLAYN (Aloqada)" if d.get("isOnline") else "OFLAYN"
                    msg += (
                        f"{i}. {icon} <b>{d.get('name', 'Terminal')}</b>\n"
                        f"   📟 Model: <code>{d.get('model', 'Hikvision')}</code>\n"
                        f"   📍 Joylashuv: {d.get('location', 'Asosiy kirish')}\n"
                        f"   🔄 Rejim: <b>{mode_uz}</b>\n"
                        f"   📡 Holat: <b>{status_uz}</b>\n"
                        f"   🌐 IP: <code>{d.get('ipAddress', '192.168.1.100')}</code>\n"
                        f"   🕒 So'nggi aloqa: <i>{d.get('last_seen') or 'Kuzatilmagan'}</i>\n\n"
                    )
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("admin"))
            return

        # Admin: Kompaniya ma'lumotlari
        if data == "admin_company":
            bot.answer_callback_query(call.id)
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Orient Tech")
            settings = get_settings()
            comp_info = None
            for c in settings.get("companies", []):
                if c.get("domain") == domain:
                    comp_info = c
                    break

            exp_str = comp_info.get("trial_expires_at", "Doimiy") if comp_info else "Doimiy korporativ"
            phone_str = comp_info.get("phone", session.get("phone", "+998 90 123-45-67")) if comp_info else "+998 90 123-45-67"
            u_str = comp_info.get("username", session.get("emp_no", "admin")) if comp_info else "admin"

            info_msg = (
                f"🏢 <b>KOMPANIYA VA HISOB MA'LUMOTLARI</b>\n\n"
                f"🏢 <b>Nomi:</b> {company_name}\n"
                f"🌐 <b>Kompaniya kodi (domen):</b> <code>{domain}</code>\n"
                f"👤 <b>Administrator login:</b> <code>{u_str}</code>\n"
                f"📞 <b>Aloqa telefoni:</b> <code>{phone_str}</code>\n"
                f"⏳ <b>Tarif / Sinov muddati:</b> 7 kunlik sinov (Tugash: <b>{exp_str}</b>)\n\n"
                "━━━━━━━━━━━━━━━━━━━━━\n"
                "🌐 <b>Web platforma:</b> https://hr.ecos.uz\n"
                "📱 <b>Mobil ilova (APK):</b> https://hr.ecos.uz/static/uploads/ecosHR.apk\n\n"
                "💡 <i>Web va Mobil ilovaga yuqoridagi Domen, Login va Parol bilan kirasiz.</i>"
            )
            bot.send_message(chat_id, info_msg, reply_markup=get_back_inline("admin"))
            return

        # Admin: E'lon
        if data == "admin_broadcast":
            bot.answer_callback_query(call.id)
            USER_STATES[chat_id] = "waiting_broadcast_text"
            bot.send_message(chat_id, get_text("broadcast_prompt", lang), reply_markup=get_cancel_keyboard(lang))
            return

        # Switch to Employee
        if data == "switch_to_emp":
            bot.answer_callback_query(call.id, "👤 Xodim rejimiga o'tildi")
            bot.send_message(
                chat_id,
                "👤 <b>Xodim boshqaruv menyusi:</b>",
                reply_markup=get_employee_inline_menu(lang, is_admin=True)
            )
            return

        # Switch to Admin
        if data in ["switch_to_admin", "admin_refresh", "back_to_admin"]:
            bot.answer_callback_query(call.id, "⚡ Admin panel")
            bot.send_message(
                chat_id,
                "⚡ <b>Admin Boshqaruv Paneli:</b>",
                reply_markup=get_admin_inline_menu(lang)
            )
            return

        # Back to Employee
        if data in ["back_to_employee", "switch_to_emp"]:
            bot.answer_callback_query(call.id)
            bot.send_message(
                chat_id,
                "👤 <b>Xodim boshqaruv menyusi:</b>",
                reply_markup=get_employee_inline_menu(lang, is_admin=(session.get("role") == "admin"))
            )
            return

        # Til menyusi
        if data == "menu_lang":
            bot.answer_callback_query(call.id)
            bot.send_message(chat_id, get_text("select_lang", lang), reply_markup=get_language_inline())
            return

        # Xodim: Bugungi davomat
        if data == "emp_today":
            bot.answer_callback_query(call.id)
            emp_no = session.get("emp_no")
            name = session.get("name", "Xodim")
            res = get_employee_today_attendance(emp_no)
            if res:
                msg = get_text(
                    "today_attendance", lang,
                    date=res["date"],
                    name=name,
                    actual_in=res["actual_in"],
                    actual_out=res["actual_out"],
                    hours=res["worked_hours"],
                    minutes=res["worked_minutes"],
                    late=f"{res['late_minutes']} daqiqa" if res["is_late"] else "Kechikish yo'q (O'z vaqtida)",
                    status=res["status"]
                )
            else:
                msg = f"⏱ Hurmatli <b>{name}</b>, bugun hali tizimda sizning Face ID qaydingiz mavjud emas."
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("employee"))
            return

        # Xodim: Oylik tabel
        if data == "emp_month":
            bot.answer_callback_query(call.id)
            emp_no = session.get("emp_no")
            now = datetime.datetime.now()
            summary = get_monthly_summary(emp_no, now.year, now.month)
            msg = get_text(
                "month_attendance", lang,
                name=session.get("name", "Xodim"),
                month_name=MONTH_NAMES_UZ[now.month],
                year=now.year,
                work_days=summary["work_days"],
                present_days=summary["present_days"],
                late_days=summary["late_days"],
                total_late_min=summary["total_late_min"],
                total_hours=summary["total_hours"],
                total_minutes=summary["total_minutes"]
            )
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("employee"))
            return

        # Xodim: Oylik maosh
        if data == "emp_payroll":
            bot.answer_callback_query(call.id)
            emp_no = session.get("emp_no")
            now = datetime.datetime.now()
            p = calculate_payroll_data(emp_no, now.year, now.month)
            if not p:
                bot.send_message(chat_id, "Maosh hisob-kitobini aniqlab bo'lmadi.", reply_markup=get_back_inline("employee"))
                return
            msg = get_text(
                "payroll_info", lang,
                name=session.get("name", "Xodim"),
                month_name=MONTH_NAMES_UZ[now.month],
                year=now.year,
                base_salary=f"{p['base_salary']:,}".replace(",", " "),
                bonus=f"{p['bonus']:,}".replace(",", " "),
                penalty=f"{p['penalty']:,}".replace(",", " "),
                net_salary=f"{p['net_salary']:,}".replace(",", " "),
                status=p["status"]
            )
            bot.send_message(chat_id, msg, reply_markup=get_back_inline("employee"))
            return

        # Xodim: Profil
        if data == "emp_profile":
            bot.answer_callback_query(call.id)
            emp = find_employee_by_no(session.get("emp_no")) or {}
            domain = session.get("domain", "orient-tech")
            company_name = session.get("company_name", "Kompaniya")
            prof = (
                f"👤 <b>MENING PROFILIM</b>\n\n"
                f"🏢 <b>Kompaniya:</b> {company_name} (<code>{domain}</code>)\n"
                f"👤 <b>F.I.SH:</b> {emp.get('name', session.get('name', '—'))}\n"
                f"🆔 <b>Tabel raqam:</b> <code>{session.get('emp_no', '—')}</code>\n"
                f"💼 <b>Lavozim:</b> {emp.get('position', 'Mutaxassis')}\n"
                f"🏢 <b>Bo'lim:</b> {emp.get('department', 'Umumiy')}\n"
                f"📞 <b>Telefon:</b> {emp.get('phone', session.get('phone', '—'))}\n"
                f"🕒 <b>Ish vaqti:</b> 09:00 — 18:00\n"
            )
            bot.send_message(chat_id, prof, reply_markup=get_back_inline("employee"))
            return

        # Xodim: Ta'til arizasi
        if data == "emp_leave":
            bot.answer_callback_query(call.id)
            USER_STATES[chat_id] = "waiting_leave_reason"
            bot.send_message(chat_id, get_text("ask_leave_reason", lang), reply_markup=get_cancel_keyboard(lang))
            return

        # 2. Excel Tabel generatsiyasi
        if data.startswith("tabel_"):
            parts = data.split("_")
            year = int(parts[1])
            month = int(parts[2])
            bot.answer_callback_query(call.id, "⏳ Excel tayyorlanmoqda...")
            bot.send_chat_action(chat_id, "upload_document")

            try:
                filepath = generate_attendance_excel(year, month)
                month_name = MONTH_NAMES_UZ[month]
                caption = get_text("excel_tabel_caption", get_user_language(chat_id), month_name=month_name, today=datetime.date.today().strftime("%d.%m.%Y"))
                with open(filepath, "rb") as doc:
                    bot.send_document(chat_id, doc, caption=caption, visible_file_name=f"Davomat_Tabel_{month_name}_{year}.xlsx")
            except Exception as e:
                bot.send_message(chat_id, f"❌ Excel faylni yaratishda xatolik: {e}")
            return

        # 3. Excel Maosh Vedomost generatsiyasi
        if data.startswith("payroll_"):
            parts = data.split("_")
            year = int(parts[1])
            month = int(parts[2])
            bot.answer_callback_query(call.id, "⏳ Excel tayyorlanmoqda...")
            bot.send_chat_action(chat_id, "upload_document")

            try:
                filepath = generate_payroll_excel(year, month)
                month_name = MONTH_NAMES_UZ[month]
                caption = get_text("excel_payroll_caption", get_user_language(chat_id), month_name=month_name, today=datetime.date.today().strftime("%d.%m.%Y"))
                with open(filepath, "rb") as doc:
                    bot.send_document(chat_id, doc, caption=caption, visible_file_name=f"Ish_Haqi_Vedomost_{month_name}_{year}.xlsx")
            except Exception as e:
                bot.send_message(chat_id, f"❌ Excel faylni yaratishda xatolik: {e}")
            return

        # 4. Ta'til arizasini ma'qullash / rad etish
        if data.startswith("leave_approve_"):
            req_id = data.split("_")[2]
            bot.answer_callback_query(call.id, "✅ Ariza ma'qullandi!")
            bot.edit_message_text(f"{call.message.text}\n\n<b>✅ MA'QULLANDI (Admin tomonidan)</b>", chat_id, call.message.message_id)
            return

        if data.startswith("leave_reject_"):
            req_id = data.split("_")[2]
            bot.answer_callback_query(call.id, "❌ Ariza rad etildi!")
            bot.edit_message_text(f"{call.message.text}\n\n<b>❌ RAD ETILDI (Admin tomonidan)</b>", chat_id, call.message.message_id)
            return

    return bot
