@echo off
title MIZAN Backend Launcher
echo ============================================
echo   MIZAN Backend - One-click Launcher
echo ============================================
echo.

cd /d "%~dp0"

rem --- 1) locate node.exe (PATH -> system install -> WorkBuddy bundled) ---
set "NODE="
for /f "tokens=*" %%i in ('where node 2^>nul') do if not defined NODE set "NODE=%%i"
if not defined NODE if exist "C:\Program Files\nodejs\node.exe" set "NODE=C:\Program Files\nodejs\node.exe"
if not defined NODE if exist "%USERPROFILE%\.workbuddy\binaries\node\versions\22.23.4-6\node.exe" set "NODE=%USERPROFILE%\.workbuddy\binaries\node\versions\22.23.4-6\node.exe"
if not defined NODE (
  echo [ERROR] Node.js not found. Install Node.js or check the path above.
  echo.
  pause
  exit /b 1
)

rem --- 2) avoid double-start ---
netstat -ano | findstr ":4000 " | findstr "LISTENING" >nul
if %errorlevel%==0 (
  echo [INFO] Port 4000 is already listening - backend is likely running.
  echo        Try http://localhost:4000 in your browser.
  echo        If it is broken, close the "MIZAN Backend" window first.
  echo.
  pause
  exit /b 0
)

rem --- 3) launch backend in its own window ---
echo Starting backend with:
echo   %NODE%
echo.
start "MIZAN Backend" "%NODE%" "%~dp0backend\server.js"
timeout /t 2 >nul

echo [OK] Backend started.
echo   Local  : http://localhost:4000
echo   Phone  : http://192.168.1.103:4000  (same WiFi)
echo.
echo Keep the "MIZAN Backend" window open. Close it to stop the service.
echo.
pause
