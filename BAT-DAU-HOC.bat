@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Tai tai https://nodejs.org roi mo lai file nay.
  pause
  exit /b 1
)
echo Dang mo phan mem. Giu cua so nay mo trong luc hoc.
node server.mjs --open
if errorlevel 1 pause
