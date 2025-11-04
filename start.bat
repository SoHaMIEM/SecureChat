@echo off
title SafeChat - Starting Services
echo ========================================
echo Starting SafeChat Services
echo ========================================
echo.

REM Get the script directory
set SCRIPT_DIR=%~dp0

echo Starting Model Service...
start "SafeChat - Model Service" cmd /k "cd /d %SCRIPT_DIR%model-service && venv\Scripts\activate && uvicorn app:app --host 0.0.0.0 --port 8080 --reload"

echo Waiting 5 seconds for model service to start...
timeout /t 5 /nobreak > nul

echo Starting Backend...
start "SafeChat - Backend" cmd /k "cd /d %SCRIPT_DIR%backend && npm run dev"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend...
start "SafeChat - Frontend" cmd /k "cd /d %SCRIPT_DIR%frontend && npm run dev"

echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Services:
echo - Model Service: http://localhost:8080
echo - Backend API:   http://localhost:5000
echo - Frontend:      http://localhost:3000
echo.
echo Press any key to stop all services...
pause > nul

echo.
echo Stopping services...
taskkill /FI "WindowTitle eq SafeChat - Model Service*" /T /F > nul 2>&1
taskkill /FI "WindowTitle eq SafeChat - Backend*" /T /F > nul 2>&1
taskkill /FI "WindowTitle eq SafeChat - Frontend*" /T /F > nul 2>&1

echo Services stopped.
pause
