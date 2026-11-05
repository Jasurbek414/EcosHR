import os
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
DATA_DIR = os.path.join(BACKEND_DIR, "data")

# Docker yoki Local muhitni aniqlash
if os.path.exists("/app/data/settings.json"):
    DATA_DIR = "/app/data"
elif not os.path.exists(DATA_DIR) and os.path.exists(os.path.join(BASE_DIR, "data")):
    DATA_DIR = os.path.join(BASE_DIR, "data")

DB_PATH = os.path.join(DATA_DIR, "faceid.db")
SETTINGS_PATH = os.path.join(DATA_DIR, "settings.json")
BOT_DATA_PATH = os.path.join(DATA_DIR, "bot_data.json")

# APK yo'li
APK_PATH = os.path.join(BASE_DIR, "ecosHR.apk")
if not os.path.exists(APK_PATH) and os.path.exists(os.path.join(BASE_DIR, "backend", "static", "uploads", "ecosHR.apk")):
    APK_PATH = os.path.join(BASE_DIR, "backend", "static", "uploads", "ecosHR.apk")

# API URL (agar backend orqali murojaat qilish zarur bo'lsa)
API_BASE_URL = os.getenv("ECOS_API_URL", "http://127.0.0.1:5000")

# Bot sozlamalari
DEFAULT_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")

def get_settings():
    if os.path.exists(SETTINGS_PATH):
        try:
            with open(SETTINGS_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}

def save_settings(data):
    try:
        os.makedirs(os.path.dirname(SETTINGS_PATH), exist_ok=True)
        with open(SETTINGS_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"Error saving settings: {e}")

def get_bot_token():
    settings = get_settings()
    token = settings.get("telegram_bot", {}).get("bot_token")
    if token and token.strip():
        return token.strip()
    return DEFAULT_BOT_TOKEN

def set_bot_token(token):
    settings = get_settings()
    if "telegram_bot" not in settings:
        settings["telegram_bot"] = {}
    settings["telegram_bot"]["bot_token"] = token.strip()
    settings["telegram_bot"]["enabled"] = True
    save_settings(settings)

# Ish vaqti standartlari
DEFAULT_SHIFT_START = "09:00"
DEFAULT_SHIFT_END = "18:00"
LATE_GRACE_MINUTES = 5 # 5 daqiqagacha kechikish hisoblanmaydi
