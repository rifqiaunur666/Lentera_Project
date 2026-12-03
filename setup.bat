@echo off
title Setup Lentera Project
cd /d "%~dp0"
echo ==========================================
echo   SETUP LENTERA PROJECT
echo ==========================================
node --version
if errorlevel 1 (
  echo Node.js belum terpasang. Instal Node.js LTS terlebih dahulu.
  pause
  exit /b 1
)
npm --version
if errorlevel 1 (
  echo NPM tidak ditemukan.
  pause
  exit /b 1
)
echo.
echo Menginstal semua dependency...
call npm install
if errorlevel 1 (
  echo.
  echo Instalasi gagal. Periksa koneksi internet dan versi Node.js.
  pause
  exit /b 1
)
echo.
echo Selesai. Selanjutnya isi .env.local lalu jalankan start.bat.
pause
