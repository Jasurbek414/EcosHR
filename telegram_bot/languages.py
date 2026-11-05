# telegram_bot/languages.py
# ecosHR ko'p tilli lug'ati

TEXTS = {
    "uz": {
        "welcome": "👋 Assalomu alaykum, <b>{name}</b>!\n\n🏢 <b>ecosHR</b> — Avtomatlashtirilgan HR va Face ID Davomat Boshqaruv Tizimiga xush kelibsiz!",
        "ask_contact": "Iltimos, profilingizni tizimga bog'lash uchun quyidagi <b>📱 Telefon raqamni yuborish</b> tugmasini bosing:",
        "btn_send_contact": "📱 Telefon raqamni yuborish",
        "btn_login_code": "🔑 Xodim ID orqali kirish",
        "enter_emp_code": "Iltimos, Xodim ID raqamingizni kiriting (masalan: <code>1001</code>):",
        "contact_linked": "✅ Telefon raqamingiz muvaffaqiyatli tasdiqlandi!\n👤 Xodim: <b>{name}</b>\n🏢 Bo'lim: <b>{dept}</b>",
        "contact_not_found": "⚠️ Kechirasiz, bu raqam tizimdagi hech bir xodimga biriktirilmagan.\nIltimos, HR ma'muriyatiga murojaat qiling yoki Xodim ID orqali urinib ko'ring.",
        "admin_welcome": "⚡️ <b>Boshqaruv Paneli (Admin) faollashdi!</b>\nHurmatli <b>{name}</b>, siz barcha korxona davomati va hisobotlarini boshqara olasiz.",
        
        # Asosiy menyu (Xodim)
        "menu_today": "⏱ Bugungi davomatim",
        "menu_month": "📅 Oylik davomat (Tabel)",
        "menu_payroll": "💰 Oylik hisob-kitob",
        "menu_profile": "👤 Mening profilim",
        "menu_leave": "📝 Ta'til / Javob arizasi",
        "menu_apk": "📲 Mobil ilovani yuklab olish",
        "menu_lang": "🌐 Tilni o'zgartirish",
        "menu_main": "🏠 Asosiy Menyu",
        
        # Asosiy menyu (Admin)
        "admin_menu_today": "📊 Bugungi davomat monitoringi",
        "admin_menu_employees": "👥 Xodimlar ro'yxati",
        "admin_menu_excel_tabel": "📑 Excel Davomat Tabeli",
        "admin_menu_excel_payroll": "💳 Excel Maosh Vedomosti",
        "admin_menu_faceid": "📡 Face ID Terminal holati",
        "admin_menu_broadcast": "📢 Xodimlarga e'lon",
        "admin_menu_switch_user": "👤 Xodim ko'rinishiga o'tish",
        "admin_menu_switch_admin": "⚡️ Admin panelga qaytish",
        
        # Profil
        "profile_title": "👤 <b>XODIM PROFILI</b>\n\n"
                         "🆔 ID raqami: <code>{emp_no}</code>\n"
                         "👤 F.I.SH: <b>{name}</b>\n"
                         "🏢 Bo'lim: <b>{dept}</b>\n"
                         "💼 Lavozim: <b>{pos}</b>\n"
                         "📞 Telefon: <code>{phone}</code>\n"
                         "💵 Asosiy maosh: <b>{salary} so'm</b>\n"
                         "📅 Ish vaqti: <b>09:00 — 18:00</b>",
                         
        # Bugungi davomat
        "today_attendance": "⏱ <b>BUGUNGI DAVOMAT NATIJALARI</b>\n\n"
                            "📅 Sana: <b>{date}</b>\n"
                            "👤 Xodim: <b>{name}</b>\n"
                            "🚪 Birinchi kirish (Face ID): <b>{actual_in}</b>\n"
                            "🏁 Oxirgi chiqish: <b>{actual_out}</b>\n"
                            "⏱ Ishlangan vaqt: <b>{hours} soat</b> ({minutes} daqiqa)\n"
                            "⚠️ Kechikish: <b>{late}</b>\n"
                            "📌 Holat: <b>{status}</b>\n\n"
                            "<i>* Eslatma: Belgilangan ish vaqtidan erta kelish qo'shimcha ish hisoblanmaydi (09:00 dan hisoblanadi).</i>",
                            
        # Oylik davomat
        "month_attendance": "📅 <b>{month_name} OYI DAVOMAT HISOBOTI</b>\n\n"
                            "👤 Xodim: <b>{name}</b> (<code>{emp_no}</code>)\n"
                            "🏢 Bo'lim: <b>{dept}</b>\n\n"
                            "✅ Ishlangan kunlar: <b>{work_days} kun</b>\n"
                            "⏱ Jami ishlangan vaqt: <b>{total_hours} soat</b>\n"
                            "⚠️ Umumiy kechikish: <b>{total_late_min} daqiqa</b> ({late_days_count} marta)\n"
                            "{late_days_detail}\n"
                            "📊 Davomat intizomi: <b>{discipline_rate}%</b>",
                            
        # Oylik maosh hisob-kitobi
        "payroll_breakdown": "💰 <b>{month_name} OYI MAOSH HISOB-KITOBI</b>\n\n"
                             "👤 Xodim: <b>{name}</b>\n"
                             "💵 Asosiy oklad: <b>{base_salary} so'm</b>\n"
                             "📅 Ishlangan kunlar: <b>{work_days} kun</b> (Reja: 22 kun)\n"
                             "⭐️ KPI & Bonus: <b>+{kpi_bonus} so'm</b>\n"
                             "⚠️ Kechikish jarimasi: <b>-{penalty} so'm</b> ({late_min} daqiqa uchun)\n"
                             "──────────────────────\n"
                             "💳 <b>Qo'lga tegadigan summa: {net_salary} so'm</b>",
                             
        # Ta'til / Javob
        "leave_prompt": "📝 <b>Javob yoki ta'til so'rash arizasi</b>\n\nIltimos, arizangiz sababi va qaysi sanalarga ruxsat so'rayotganingizni yozib yuboring:\n<i>(Masalan: Ertaga oilaviy sababga ko'ra soat 14:00 gacha javob so'rayman)</i>",
        "leave_submitted": "✅ Arizangiz qabul qilindi va HR bo'limiga ko'rib chiqish uchun yuborildi. Natija haqida xabar beramiz.",
        
        # Admin: Bugungi monitoring
        "admin_today_stats": "📊 <b>BUGUNGI UMUMIY MONITORING</b>\n\n"
                             "📅 Sana: <b>{date}</b>\n"
                             "👥 Jami ro'yxatdagi xodimlar: <b>{total} ta</b>\n"
                             "✅ Ishga kelganlar: <b>{present} ta</b>\n"
                             "⚠️ Kech qolganlar: <b>{late} ta</b>\n"
                             "❌ Kelmaganlar: <b>{absent} ta</b>\n\n"
                             "🟢 <b>Kech qolganlar ro'yxati:</b>\n{late_list}",
                             
        # Face ID holati
        "faceid_status": "📡 <b>FACE ID TERMINAL HOLATI</b>\n\n"
                         "📟 Qurilma: <b>Hikvision Face ID Terminal</b>\n"
                         "🌐 Model: <b>DS-K1T673DX</b>\n"
                         "🔗 Protokol: <b>ISUP 5.0 (Ehome)</b>\n"
                         "🟢 Holat: <b>{status}</b>\n"
                         "🕒 So'nggi signal: <b>{last_seen}</b>\n"
                         "🏠 IP Manzil: <code>192.168.23.51</code>\n"
                         "🚪 Eshik holati: <b>Ishchi rejimda</b>",
                         
        # E'lon yuborish
        "broadcast_prompt": "📢 <b>Barcha xodimlarga e'lon yuborish</b>\n\nBarcha xodimlarga yetkazilishi kerak bo'lgan e'lon matnini yozib yuboring:",
        "broadcast_success": "✅ E'lon barcha <b>{count} ta</b> xodimga yetkazildi!",
        
        # Excel
        "excel_generating": "⏳ Excel hisobot tayyorlanmoqda, iltimos kuting...",
        "excel_tabel_caption": "📑 <b>{month_name} oyi uchun rasmiy Davomat Tabeli (Excel)</b>\n\n🏢 Korxona: <b>ecosHR (Orient Tech)</b>\n📅 Sana: {today}",
        "excel_payroll_caption": "💳 <b>{month_name} oyi uchun Ish Haqi Vedomosti (Excel)</b>\n\n🏢 Korxona: <b>ecosHR (Orient Tech)</b>\n📅 Sana: {today}",
        
        # APK
        "apk_caption": "📲 <b>ecosHR Android Mobil Ilovasi (v2.7)</b>\n\n"
                       "✨ Imkoniyatlari:\n"
                       "• Yuzni tanish (Face ID) integratsiyasi\n"
                       "• Jonli davomat kalendari va tabel\n"
                       "• KPI va maosh kalkulyatori (Excel ko'rinishida)\n"
                       "• Tungi va kunduzgi rejim\n"
                       "• Offline & Online rejim",
                       
        "select_lang": "Iltimos, tilni tanlang / Пожалуйста, выберите язык:"
    },
    
    "kr": {
        "welcome": "👋 Ассалому алайкум, <b>{name}</b>!\n\n🏢 <b>ecosHR</b> — Автоматлаштирилган HR ва Face ID Давомат Бошқарув Тизимига хуш келибсиз!",
        "ask_contact": "Илтимос, профилингизни тизимга боғлаш учун қуйидаги <b>📱 Телефон рақамни юбориш</b> тугмасини босинг:",
        "btn_send_contact": "📱 Телефон рақамни юбориш",
        "btn_login_code": "🔑 Ходим ID орқали кириш",
        "enter_emp_code": "Илтимос, Ходим ID рақамингизни киритинг (масалан: <code>1001</code>):",
        "contact_linked": "✅ Телефон рақамингиз муваффақиятли тасдиқланди!\n👤 Ходим: <b>{name}</b>\n🏢 Бўлим: <b>{dept}</b>",
        "contact_not_found": "⚠️ Кечирасиз, бу рақам тизимдаги ҳеч бир ходимга бириктирилмаган.\nИлтимос, HR маъмуриятига мурожаат қилинг.",
        "admin_welcome": "⚡️ <b>Бошқарув Панели (Админ) фаоллашди!</b>\nҲурматли <b>{name}</b>, сиз барча корхона давомати ва ҳисоботларини бошқара оласиз.",
        "menu_today": "⏱ Бугунги давоматим",
        "menu_month": "📅 Ойлик давомат (Табель)",
        "menu_payroll": "💰 Ойлик ҳисоб-китоб",
        "menu_profile": "👤 Менинг профилим",
        "menu_leave": "📝 Таътил / Жавоб аризаси",
        "menu_apk": "📲 Мобил иловани юклаб олиш",
        "menu_lang": "🌐 Тилни ўзгартириш",
        "menu_main": "🏠 Асосий Меню",
        "admin_menu_today": "📊 Бугунги давомат мониторинги",
        "admin_menu_employees": "👥 Ходимлар рўйхати",
        "admin_menu_excel_tabel": "📑 Excel Давомат Табели",
        "admin_menu_excel_payroll": "💳 Excel Маош Ведомости",
        "admin_menu_faceid": "📡 Face ID Терминал ҳолати",
        "admin_menu_broadcast": "📢 Ходимларга эълон",
        "admin_menu_switch_user": "👤 Ходим кўринишига ўтиш",
        "admin_menu_switch_admin": "⚡️ Админ панелга қайтиш",
        "select_lang": "Илтимос, тилни танланг:"
    },

    "ru": {
        "welcome": "👋 Здравствуйте, <b>{name}</b>!\n\n🏢 Добро пожаловать в <b>ecosHR</b> — Автоматизированную систему управления персоналом и Face ID посещаемостью!",
        "ask_contact": "Пожалуйста, нажмите кнопку ниже <b>📱 Отправить номер телефона</b> для привязки вашего профиля:",
        "btn_send_contact": "📱 Отправить номер телефона",
        "btn_login_code": "🔑 Войти по ID сотрудника",
        "enter_emp_code": "Пожалуйста, введите ваш ID сотрудника (например: <code>1001</code>):",
        "contact_linked": "✅ Номер телефона успешно подтверждён!\n👤 Сотрудник: <b>{name}</b>\n🏢 Отдел: <b>{dept}</b>",
        "contact_not_found": "⚠️ Извините, данный номер не привязан ни к одному сотруднику в системе.\nПожалуйста, обратитесь в отдел кадров (HR).",
        "admin_welcome": "⚡️ <b>Панель управления (Admin) активирована!</b>\nУважаемый(ая) <b>{name}</b>, у вас есть полный доступ к мониторингу и отчётам.",
        "menu_today": "⏱ Моя посещаемость сегодня",
        "menu_month": "📅 Табель за месяц",
        "menu_payroll": "💰 Расчёт заработной платы",
        "menu_profile": "👤 Мой профиль",
        "menu_leave": "📝 Заявление на отпуск / отгул",
        "menu_apk": "📲 Скачать мобильное приложение",
        "menu_lang": "🌐 Изменить язык",
        "menu_main": "🏠 Главное меню",
        "admin_menu_today": "📊 Мониторинг за сегодня",
        "admin_menu_employees": "👥 Список сотрудников",
        "admin_menu_excel_tabel": "📑 Табель посещаемости (Excel)",
        "admin_menu_excel_payroll": "💳 Расчётная ведомость (Excel)",
        "admin_menu_faceid": "📡 Статус терминала Face ID",
        "admin_menu_broadcast": "📢 Объявление сотрудникам",
        "admin_menu_switch_user": "👤 Режим сотрудника",
        "admin_menu_switch_admin": "⚡️ Вернуться в панель Admin",
        "select_lang": "Пожалуйста, выберите язык:"
    },

    "en": {
        "welcome": "👋 Hello, <b>{name}</b>!\n\n🏢 Welcome to <b>ecosHR</b> — Automated HR & Face ID Attendance Management System!",
        "ask_contact": "Please click the button below <b>📱 Send Phone Number</b> to link your profile:",
        "btn_send_contact": "📱 Send Phone Number",
        "btn_login_code": "🔑 Login via Employee ID",
        "enter_emp_code": "Please enter your Employee ID (e.g., <code>1001</code>):",
        "contact_linked": "✅ Phone number verified successfully!\n👤 Employee: <b>{name}</b>\n🏢 Department: <b>{dept}</b>",
        "contact_not_found": "⚠️ Sorry, this phone number is not linked to any registered employee.\nPlease contact HR administration.",
        "admin_welcome": "⚡️ <b>Admin Control Panel Activated!</b>\nWelcome <b>{name}</b>, you have full access to company attendance and analytics.",
        "menu_today": "⏱ My Attendance Today",
        "menu_month": "📅 Monthly Timesheet",
        "menu_payroll": "💰 Salary & Payroll",
        "menu_profile": "👤 My Profile",
        "menu_leave": "📝 Request Leave / Day Off",
        "menu_apk": "📲 Download Mobile App",
        "menu_lang": "🌐 Change Language",
        "menu_main": "🏠 Main Menu",
        "admin_menu_today": "📊 Today's Attendance Monitoring",
        "admin_menu_employees": "👥 Employee Directory",
        "admin_menu_excel_tabel": "📑 Timesheet Report (Excel)",
        "admin_menu_excel_payroll": "💳 Payroll Slip (Excel)",
        "admin_menu_faceid": "📡 Face ID Terminal Status",
        "admin_menu_broadcast": "📢 Broadcast Announcement",
        "admin_menu_switch_user": "👤 Employee View",
        "admin_menu_switch_admin": "⚡️ Back to Admin Panel",
        "select_lang": "Please select your preferred language:"
    }
}

def get_text(key, lang="uz", **kwargs):
    bundle = TEXTS.get(lang, TEXTS["uz"])
    text = bundle.get(key) or TEXTS["uz"].get(key, key)
    if kwargs:
        try:
            return text.format(**kwargs)
        except Exception:
            return text
    return text
