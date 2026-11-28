# 🏢 EcosHR Enterprise — Kadrlar va Biometrik Face ID Platformasi

**EcosHR** — korxona va tashkilotlarda inson resurslarini boshqarish (HR), real vaqtdagi davomat monitoringi, Hikvision Face ID terminallari integratsiyasi, ish haqi (payroll) va avtomatlashtirilgan hisobotlar uchun mo'ljallangan mustaqil korporativ ekotizim.

---

## 🚀 Texnologik Stek

* **Web Frontend:** React 19, Vite, Tailwind CSS v4, Lucide React
* **Backend API & ISUP Server:** Python 3.11, Flask, Flask-SQLAlchemy, Flask-SocketIO, Eventlet
* **Mobil Ilova:** Flutter 3.x (Dart) — Android & iOS
* **Telegram Bot:** Python, pyTelegramBotAPI, openpyxl (Excel avtomatlashtirish)
* **Ma'lumotlar Bazasi:** SQLite (`faceid.db`) + Multi-tenant JSON data storage
* **Infratuzilma:** Docker, Docker Compose, Nginx, Cloudflare Tunnel

---

## 📂 Loyiha Tuzilishi

```
EcosHR/
├── src/                          # Web Frontend manba kodlari (React)
│   ├── components/               # UI qismlari (Dashboard, Attendance, Payroll, FaceID...)
│   │   └── faceid/               # Face ID terminallar monitoringi va Ulanish Ustasi (Wizard)
│   └── services/                 # API va brauzer saqlash xizmatlari
├── backend/                      # Backend API va TCP ISUP Server (Python/Flask)
│   ├── app/
│   │   ├── models/               # SQLAlchemy modellari (User, AccessLog)
│   │   ├── routes/               # API marshrutlari (api.py, web.py, superadmin.py)
│   │   └── services/             # ISUP 5.0 TCP Server (isup_service.py) va ISAPI klienti
│   ├── data/                     # Ma'lumotlar bazasi va korxona sozlamalari
│   └── run.py                    # Backend va ISUP serverni ishga tushiruvchi asosiy fayl
├── mobile/                       # Flutter mobil ilovasi
│   └── lib/                      # Mobil ekranlar (Attendance, KPI, Payroll, FaceID Guide...)
├── telegram_bot/                 # Telegram bildirishnomalar va Excel hisobot boti
├── docker-compose.yml            # Docker orqali konteynerlarni ishga tushirish
├── nginx.conf                    # Nginx teskari proksi konfiguratsiyasi
└── FACEID_INTEGRATION_GUIDE.md   # Face ID terminallarini ulash bo'yicha to'liq qo'llanma
```

---

## 📹 Face ID Terminallari Integratsiyasi (ISUP 5.0)

Loyiha Hikvision MinMoe (DS-K1T seriyasi) terminallari bilan to'g'ridan-to'g'ri **ISUP 5.0 (EHome 5.0)** protokoli orqali ishlaydi.

* **Server manzili:** `ecoshr.uz`
* **CMS Port (TCP):** `7660`
* **Alarm Port (TCP):** `7661`
* **Maxfiy kalit (ISUP Key):** `Ecos2026`

Batafsil bosqichma-bosqich sozlash bo'yicha yo'riqnoma: **[FACEID_INTEGRATION_GUIDE.md](FACEID_INTEGRATION_GUIDE.md)** faylida keltirilgan.

---

## 🛠 Ishga Tushirish

### 1. Docker orqali (Production):
```bash
docker compose up -d --build
```

### 2. Lokal Ishlab Chiqish (Development):

**Backend va ISUP Server:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

**Frontend:**
```bash
npm install
npm run dev
```

**Mobil Ilova:**
```bash
cd mobile
flutter pub get
flutter run
```
