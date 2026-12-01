@echo off
cd /d "%~dp0"
echo.
echo ================================================
echo   HEXTECH REMOTE - First-Time Setup
echo ================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js 18+ is required but was not found.
  echo Download it from: https://nodejs.org/
  pause
  exit /b 1
)

echo Installing dependencies...
call npm install
if errorlevel 1 (
  echo [ERROR] npm install failed.
  pause
  exit /b 1
)

echo Creating Desktop shortcut...
call "%~dp0Create Desktop Shortcut.cmd" < nul

echo Launching Hextech Remote...
start "" wscript.exe "%~dp0Hextech Remote.vbs"
