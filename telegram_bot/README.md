# 🤖 ecosHR — Telegram Bot Tizimi

**ecosHR Telegram Bot** — bu korxona xodimlari va HR rahbarlari uchun mo'ljallangan to'liq avtomatlashtirilgan davomat, maosh hisoboti va boshqaruv boti.

---

## 🚀 1. Telegram Botni Sozlash va Ishga Tushirish

### 1-qadam: @BotFather orqali Bot yaratish
1. Telegramda [@BotFather](https://t.me/BotFather) ga kiring.
2. `/newbot` buyrug'ini yuboring.
3. Botingizga nom bering (masalan: `ecosHR Davomat Boti`) va username bering (masalan: `ecos_hr_bot`).
4. Sizga berilgan **HTTP API Token**ni nusxalab oling (masalan: `7123456789:AAH...`).

### 2-qadam: Botni Ishga Tushirish
Botni ishga tushirishning 2 ta qulay usuli mavjud:

#### A variant: `run_bot.bat` orqali (Tavsiya etiladi)
Loyiha bosh papkasidagi `run_bot.bat` faylini ikki marta bosing. Agar token kiritilmagan bo'lsa, konsolda token kiritishingizni so'raydi va uni `settings.json` ga eslab qoladi.

#### B variant: Buyruqlar qatori (CMD / PowerShell) orqali:
```bash
# Tokenni bevosita uzatib ishga tushirish:
python telegram_bot/run_bot.py --token "SIZNING_BOT_TOKENINGIZ"

# Yoki sozlamalarda saqlangan token bilan:
python telegram_bot/run_bot.py
```

---

## 👥 2. Botning Asosiy Funksiyalari

### 📱 1. Xodimlar Rejimi (Employee Mode):
- **⏱ Bugungi davomatim:**
  - Face ID orqali kirgan va chiqqan vaqti
  - Ishlangan aniq soatlar va daqiqalar
  - Kechikish mavjud bo'lsa, daqiqasi ko'rsatiladi
  - *Intizom qoidasi:* Belgilangan ish vaqtidan (09:00) erta kelish qo'shimcha ish hisoblanmaydi, belgilangan vaqtdan hisoblanadi.
- **📅 Oylik davomat (Tabel):**
  - Joriy oyda ishlangan kunlar soni va jami soatlar
  - Kech qolingan umumiy daqiqalar va kech qolingan kunlar ro'yxati
  - Davomat intizom foizi (100% dan pasayishi)
- **💰 Oylik hisob-kitob (Maosh):**
  - Asosiy oklad (bazaviy maosh)
  - Ishlangan kunlarga mutanosib hisoblangan ish haqi
  - KPI & Bonuslar qo'shilishi
  - Kechikish daqiqalari uchun jarima ayirilishi
  - Qo'lga tegadigan Netto summa
- **👤 Mening profilim:**
  - Xodim ID, F.I.SH, Bo'lim, Lavozim, Telefon va Oklad ma'lumotlari
- **📝 Ta'til / Javob arizasi:**
  - Telegram orqali 1-klikda ariza yuborish. Ariza to'g'ridan-to'g'ri HR boshqaruvchilariga yetib boradi va ma'qullash/rad etish tugmalari ko'rinadi.
- **📲 Mobil ilovani yuklab olish:**
  - `ecosHR.apk` Android ilovasini to'g'ridan-to'g'ri yuklab olish.
- **🌐 4 xil tilni qo'llab-quvvatlash:**
  - O'zbekcha (Lotin), Ўзбекча (Кирилл), Русский, English.

---

### ⚡️ 2. HR & Boshqaruvchi Rejimi (Admin Mode):
- **📊 Bugungi davomat monitoringi:**
  - Ishga kelganlar, kech qolganlar va kelmaganlar soni
  - Kech qolgan xodimlarning aniq daqiqalari bilan ro'yxati
- **👥 Xodimlar ro'yxati:**
  - Bo'limlar kesimida barcha xodimlar va ularning telefonlari
- **📑 Excel Davomat Tabeli (.xlsx):**
  - Oylik rasmiy tabelni tayyorlab, Telegramga yuboradi (1..31 kunlik kataklar, jami soatlar, yashil/kulrang rangli belgilar).
- **💳 Excel Maosh Vedomosti (.xlsx):**
  - Oylik to'lov vedomostini (.xlsx) hisoblab, to'liq formula va formatlangan jadvalda yuboradi.
- **📡 Face ID Terminal holati:**
  - Hikvision terminalining tarmog'i, aloqasi (Online/Offline) va so'nggi signali.
- **📢 Xodimlarga umumiy e'lon yuborish:**
  - Barcha bot foydalanuvchilariga ma'muriyat e'lonini jo'natish.
- **🔔 Real-time Face ID Bildirishnomalari:**
  - Xodim eshikdan o'tganda (ayniqsa kech qolganda) bot adminlarga zudlik bilan signal xabari yuboradi.

---

## 🔒 3. Avtorizatsiya Qanday Ishlaydi?
1. Foydalanuvchi botga `/start` yuboradi.
2. Bot **📱 Telefon raqamni yuborish** tugmasini chiqaradi.
3. Agar telefon raqami bazadagi xodimga mos kelsa — u avtomatik tarzda o'z profiliga ulanadi.
4. Agar raqam topilmasa, **🔑 Xodim ID orqali kirish** tugmasi orqali ID raqamini kiritib tizimga kirishi mumkin.
5. Administratorlar `/admin` buyrug'i orqali maxsus parolni kiritib, Boshqaruv Panelini faollashtirishlari mumkin.
