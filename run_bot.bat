@echo off
title ecosHR Telegram Bot
cd /d "%~dp0"
echo ========================================================
echo         ecosHR — Telegram Bot Ishga Tushirish
echo ========================================================
python telegram_bot\run_bot.py %*
pause
