# ecosHR Mobile — Rasmiy Flutter Mobil Ilovasi

Ushbu ilova **ecosHR** korporativ platformasining to'liq mustaqil ishlay oluvchi va Web platforma (`https://hr.ecos.uz`) bilan yagona backend orqali sinxronlashuvchi Flutter mobil ilovasi hisoblanadi.

---

## 🚀 Asosiy Imkoniyatlar va Funksiyalar

1. **Mustaqil Ro'yxatdan O'tish va Foydalanish:**
   - Foydalanuvchilar ilovaning o'zidan mustaqil korxona yaratishi yoki mavjud xodim loginlari bilan kirishi mumkin.
   - Web platformada ishlatish majburiy emas, ammo bir vaqtning o'zida ikkala joydan ham foydalanish mumkin. Barcha ma'lumotlar sinxron saqlanadi.

2. **Suzib Turuvchi Zamonaviy Menubar (Floating Navigation Pill):**
   - Telefon tag qismiga yopishmagan, suzib turuvchi (floating pill) premium dizayn.
   - 4 ta asosiy bo'lim:
     1. **Bosh sahifa** (Dashboard, tezkor amallar, Face ID holati, so'nggi hodisalar).
     2. **Xodimlar** (Xodimlar ro'yxati, filtrlash, qidiruv, xodim qo'shish, barcha xodimlarni o'chirish).
     3. **Davomat** (Kunlik davomat hisoboti, intizom ko'rsatkichlari).
     4. **Profil** (Foydalanuvchi ma'lumotlari, xavfsizlik va sozlamalar).

3. **Yon Menyular (Sidebar / App Drawer):**
   - 4 ta pastki menuga sig'magan maxsus bo'limlar:
     - 🏢 **Bo'limlar** (Yangi bo'lim qo'shish, rahbar tayinlash, tahrirlash).
     - 💳 **Oylik Maosh & Vedomost** (Jami oylik fondi, har bir xodimga oylik belgilash va to'lov hisobi).
     - 📈 **KPI & Bonuslar** (Intizom reytingi, avtomatlashtirilgan ballar).
     - ⚠️ **Jarimalar & Intizom** (Kechikishlar bo'yicha daqiqabay ushlab qolish).
     - 📷 **Face ID Qurilmalari** (Hikvision MinMoe terminal holati, ping va masofadan eshikni ochish).
     - 📖 **Face ID Sozlash Qo'llanmasi** (ISUP 5.0 parametrlarini terminalga kiritish bo'yicha bosqichma-bosqich yo'riqnoma).
     - 📊 **Tabel (Excel hisoboti)** (Oylik 1 dan 31 gacha kunlik matritsa, T-13 formati).
     - ⚙️ **Tizim Sozlamalari** (Mavzular, Tillar, API serveri).

4. **Tashqi Ko'rinish & Ranglar (Theming):**
   - Faol elementlar va hover holatlari **Ko'k (Royal Blue / Indigo)** rangda.
   - **Kunduzgi rejim (Light mode)** va **Tungi rejim (Dark mode)** bir marta bosish orqali almashadi.
   - Maxsus ranglar palitrasi sozlamasi.

5. **To'liq 4 Tilli Tizim (Localization):**
   - 🇺🇿 **O'zbekcha (Lotin)**
   - 🇺🇿 **Ўзбекча (Кирилл)**
   - 🇷🇺 **Русский язык**
   - 🇬🇧 **English**

6. **Davomat Intizomi Hisob-Kitob Qoidasi (Discipline Rule):**
   - **Qat'iy qoida:** Belgilangan ish vaqtidan (masalan 09:00) erta kelish qo'shimcha ish vaqtiga qo'shilmaydi, faqat belgilangan 09:00 dan hisoblanadi.
   - Kech kelingan taqdirda, kech qolgan daqiqalar va aynan qaysi sanalarda kech qolgani aniq ro'yxatda qayd etiladi.

7. **Xodimga Kirish Huquqlari va Login/Parollar Berish:**
   - Har bir xodim profilida ish boshlanishi va tugashi (masalan 09:00 - 18:00), oylik maoshi, shuningdek mobil va web platformaga kirishi uchun login, parol va roli (`admin`, `hr`, `accountant`, `employee`) biriktiriladi.

8. **Face ID Sozlash Parametrlari:**
   - Protokol: `ISUP 5.0 (EHome)`
   - Server IP: `hr.ecos.uz`
   - Server Port: `5180`
   - Maxfiy kalit (Key): `Ecos2026`

---

## 📦 Loyihani Ishga Tushirish (Run & Build)

### 1. Bog'liqliklarni yuklab olish:
```bash
cd mobile
flutter pub get
```

### 2. Emulyatorda yoki Telefonda ishga tushirish:
```bash
flutter run
```

### 3. Android APK faylini yig'ish (Release):
```bash
flutter build apk --release
```
Hosil bo'lgan APK fayl: `mobile/build/app/outputs/flutter-apk/app-release.apk`
