@echo off
title Lentera Project
cd /d "%~dp0"
if not exist "node_modules" (
  echo Dependency belum terpasang. Jalankan setup.bat terlebih dahulu.
  pause
  exit /b 1
)
if not exist ".env.local" (
  echo File .env.local belum ada.
  echo Salin .env.local.example menjadi .env.local lalu masukkan API Key Gemini.
  pause
  exit /b 1
)
echo Menjalankan Lentera Project...
call npm run dev
pause
