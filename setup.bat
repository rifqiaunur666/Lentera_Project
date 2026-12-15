@echo off
cd /d "%~dp0"
call npm install
if not exist .env.local copy .env.local.example .env.local
echo.
echo Selesai. Buka .env.local lalu isi GEMINI_API_KEY, kemudian jalankan start.bat
pause
