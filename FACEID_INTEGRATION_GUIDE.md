# 📱 EcosHR — Hikvision Face ID Terminalini Ulash va Sozlash Qo'llanmasi

Ushbu qo'llanma **Hikvision MinMoe (DS-K1T673DX, DS-K1T341AM va barcha DS-K1T seriyasi)** Face ID terminallarini **EcosHR** bulutli platformasiga to'g'ridan-to'g'ri ulash bo'yicha bosqichma-bosqich yo'riqnomani taqdim etadi.

---

## ⚡ Qisqa Parametrlar (Cheat Sheet)

Terminalga kiritilishi shart bo'lgan asosiy parametrlar:

| Parametr | Qiymat | Izoh |
| :--- | :--- | :--- |
| **Platform Access Mode** | `ISUP` *(yoki EHome 5.0)* | Platforma turi |
| **ISUP Version** | `V5.0` | Protokol versiyasi |
| **Server Address Type** | `Domain Name` *(yoki IP Address)* | Domen yoki IP orqali |
| **Server Address (Manzil)** | `ecoshr.uz` *(yoki serveringiz ochiq IP'si)* | Server domeni |
| **Server Port (CMS Port)** | `7660` | Asosiy ro'yxatdan o'tish porti |
| **Server Port (Alarm Port)** | `7661` | Voqealar va suratlar porti |
| **ISUP Key (Maxfiy Kalit)** | `Ecos2026` | Terminalni tasdiqlash paroli |
| **Preferred DNS** | `8.8.8.8` | Google DNS (majburiy) |
| **Alternate DNS** | `1.1.1.1` | Cloudflare DNS |

---

## 🛠 Bosqichma-bosqich Sozlash Tartibi

Sozlashni terminalning o'z sensorli ekranidan yoki kompyuter brauzeri orqali terminal IP manziliga (`http://192.168.x.x`) kirib amalga oshirish mumkin.

---

### 1-Qadam: Tarmoq, Shlyuz va DNS Sozlamasi (TCP/IP)
Terminal internetga mustaqil chiqa olishi va `ecoshr.uz` serverini topa olishi uchun to'g'ri shlyuz (Gateway) va DNS kiritilgan bo'lishi shart.

* **Menyu yo'nalishi:**
  * **Inglizcha:** `Configuration → Network → Basic Settings → TCP/IP`
  * **Ruscha:** `Настройка → Сеть → Базовые настройки → TCP/IP`
* **Kiritiladigan qiymatlar:**
  * **NIC Type:** `Auto` (yoki 10M/100M Auto)
  * **IPv4 Address:** Masalan: `192.168.1.100` *(Ofis tarmog'ingizdagi bo'sh statik IP)*
  * **IPv4 Subnet Mask:** `255.255.255.0`
  * **IPv4 Default Gateway (Основной шлюз):** `192.168.1.1` *(Ofis routeringizning IP manzili)*
  * **Preferred DNS Server (Предпочитаемый DNS):** `8.8.8.8` ⚠️ *(Juda muhim, bo'sh qolmasin)*
  * **Alternate DNS Server (Альтернативный DNS):** `1.1.1.1`
* **Saqlash:** **"Save" (Сохранить)** tugmasini bosing.

---

### 2-Qadam: ISUP 5.0 (EHome 5.0) Protokolini Yoqish
Bu asosiy bosqich bo'lib, terminalni EcosHR bulutiga ulaydi. Routersiz yoki statik oq IP bo'lmagan ofislarda ham to'g'ridan-to'g'ri ishlaydi.

* **Menyu yo'nalishi:**
  * **Inglizcha:** `Configuration → Network → Advanced Settings → Platform Access`
  * **Ruscha:** `Настройка → Сеть → Доп. настройки → Доступ к платформе`
* **Kiritiladigan parametrlar:**
  * **Enable (Включить):** ✅ Belgilang (Checkbox)
  * **Platform Access Mode:** `ISUP` *(yoki EHome)*
  * **ISUP Version:** `V5.0`
  * **Server Address Type:** `Domain Name` *(yoki IP Address)*
  * **Server Address / Domain Name:** `ecoshr.uz`
    * ⚠️ **MUHIM:** Boshiga `https://` yoki `http://` YOZILMAYDI! Faqat sof domen: `ecoshr.uz`
    * 💡 **Zaxira (IP Address):** Agar ofis internetida DNS sekin yoki cheklangan bo'lsa, `Server Address Type` ni `IP Address` qilib, server IP manzilini yozing: `62.169.27.106`
  * **Server Port (CMS Port):** `7660`
  * **ISUP Key (EHomeKey / Parol):** `Ecos2026`
* **Saqlash:** **"Save" (Сохранить)** tugmasini bosing.
* **Holatni tekshirish:** 5-10 soniyadan so'ng sahifani yangilang, **Register Status** qatori **"Online"** holatiga o'tishi kerak.

---

### 3-Qadam: Qo'shimcha HTTP Webhook (Listening) Sozlamasi (Ixtiyoriy)
Xodim yuzini ko'rsatganda surat va voqea loglarini qo'shimcha HTTP orqali ham parallel uzatish uchun:

* **Menyu yo'nalishi:**
  * **Inglizcha:** `Configuration → Network → Advanced Settings → HTTP Listening`  
    *(yoki `Configuration → Event → Basic Event → Notification Method → HTTP Host`)*
  * **Ruscha:** `Настройка → Сеть → Доп. настройки → HTTP Listening`
* **Parametrlar:**
  * **Host Name / IP:** `ecoshr.uz`
  * **Port:** `443`
  * **Protocol:** `HTTPS`
  * **URL (Path):** `/api/events/webhook`
  * **Data Format:** `JSON` (yoki `XML`)
* **Saqlash:** **"Save"** tugmasini bosing.

---

### 4-Qadam: Sana va Vaqtni Moslash (Time Settings)
Davomat va kechikishlar soniyagacha aniq hisoblanishi uchun terminal soatini internet bilan sinxronlashtiring:

* **Menyu yo'nalishi:**
  * `Configuration → System → System Settings → Time Settings`
* **Parametrlar:**
  * **Time Zone:** `(GMT+05:00) Tashkent, Islamabad, Karachi`
  * **NTP Server:** ✅ Yoqing
  * **Server Address:** `pool.ntp.org` (yoki `time.google.com`)
  * **NTP Port:** `123`
  * **Interval:** `60` daqiqa
* **Saqlash:** **"Save"** tugmasini bosing.

---

## 🔍 Qanday Tekshirish Mumkin?

1. **Web Dashboard orqali:**
   * `https://ecoshr.uz` (yoki lokalda `http://localhost:5173`) tizimiga kiring.
   * **"Face ID Boshqaruvi"** bo'limiga o'ting.
   * Terminal qatori **"Online" (Yashil)** bo'lib yonadi.
2. **Mobil Ilova orqali:**
   * **EcosHR** mobil ilovasiga kiring.
   * Chap menyudan (Drawer) **"Face ID Sozlamalari"** yoki **"Terminal Holati"** bo'limini oching.
   * Terminal onlayn ekani va oxirgi ulanish vaqti ko'rinadi.
3. **API orqali tekshirish:**
   * Brauzerda: `https://api.ecoshr.uz/api/isup/status` manzilini ochsangiz, ulangan terminallar ro'yxati chiqadi.

---

## ❓ Xatoliklarni Bartaraf Etish (Troubleshooting)

| Muammo | Sababi | Yechimi |
| :--- | :--- | :--- |
| **Status "Offline" bo'lib turibdi** | Terminal internetga chiqolmayapti | DNS `8.8.8.8` kiritilganini va Shlyuz (Gateway) router IP'si bilan bir xilligini tekshiring. |
| **Port xatosi** | Noto'g'ri port yozilgan | CMS Porti aynan `7660` ekanligiga ishonch hosil qiling. |
| **Parol xatosi (Auth failed)** | ISUP Key mos kelmadi | Terminaldagi ISUP Key `Ecos2026` qilib kiritilganini tekshiring. |
| **Vaqt noto'g'ri ko'rsatyapti** | TimeZone GMT+05:00 emas | Vaqt mintaqasini Toshkent (GMT+05:00) ga sozlang va NTP serverni yoqing. |
| **Yuz aniqlanadi, lekin log tushmaydi** | Alarm porti (7661) bloklangan | Firewall'da 7660 va 7661 TCP portlari ochiqligini tekshiring. |
