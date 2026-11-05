#!/usr/bin/env python3
# telegram_bot/run_bot.py
import os
import sys
import time
import argparse

# O'z papkasini Python pathga qo'shish
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)
if PARENT_DIR not in sys.path:
    sys.path.insert(0, PARENT_DIR)

try:
    if sys.stdout.encoding != 'utf-8':
        sys.stdout.reconfigure(encoding='utf-8')
    if sys.stderr.encoding != 'utf-8':
        sys.stderr.reconfigure(encoding='utf-8')
except Exception:
    pass

from config import get_bot_token, set_bot_token
from bot import create_bot

def main():
    parser = argparse.ArgumentParser(description="ecosHR Telegram Bot Runner")
    parser.add_argument("--token", "-t", type=str, help="Telegram Bot Tokeni (@BotFather dan olingan)")
    args = parser.parse_args()

    token = args.token or get_bot_token()

    if not token or token == "":
        print("=" * 60)
        print(" 🤖 EcosHR Telegram Bot sozlanishi")
        print("=" * 60)
        print("Telegram Bot tokeni topilmadi.")
        print("Telegramda @BotFather ga kirib, yangi bot yarating va tokenni oling.")
        print("(Masalan: 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ)")
        print("-" * 60)
        try:
            input_token = input("Iltimos, Telegram Bot tokenini kiriting: ").strip()
            if input_token:
                set_bot_token(input_token)
                token = input_token
            else:
                print("❌ Token kiritilmadi. Bot to'xtatildi.")
                sys.exit(1)
        except (KeyboardInterrupt, EOFError):
            print("\nTo'xtatildi.")
            sys.exit(0)

    print("=" * 60)
    print("🚀 ecosHR Telegram Bot ishga tushmoqda...")
    print(f"🔑 Token: {token[:10]}...{token[-5:]}")
    print("=" * 60)

    try:
        bot = create_bot(token)
        me = bot.get_me()
        print(f"✅ Bot muvaffaqiyatli ulandi: @{me.username} ({me.first_name})", flush=True)
        print("⚡️ Xabarlar tinglanmoqda (Polling faol)...", flush=True)
        print("To'xtatish uchun Ctrl+C bosing.\n", flush=True)

        while True:
            try:
                bot.infinity_polling(timeout=20, long_polling_timeout=20)
            except Exception as poll_err:
                print(f"⚠️ Ulanishda uzilish bo'ldi ({poll_err}). 5 soniyadan so'ng qayta ulanadi...")
                time.sleep(5)
    except KeyboardInterrupt:
        print("\n🛑 Bot to'xtatildi.")
    except Exception as e:
        print(f"❌ Xatolik yuz berdi: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
