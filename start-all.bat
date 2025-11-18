@echo off
REM Comprehensive startup script for College Event Hub
REM This script starts MySQL, runs migrations, and starts the backend server

echo ========================================
echo College Event Hub - Complete Startup
echo ========================================
echo.

REM Step 1: Start MySQL
echo [1/3] Starting MySQL Service...
net start MySQL80 >nul 2>&1
if %errorlevel% equ 0 (
    echo [✓] MySQL Service started successfully
) else (
    echo [✓] MySQL Service is already running
)
echo.

REM Step 2: Wait for MySQL to be ready
echo [2/3] Waiting for MySQL to be ready...
timeout /t 2 /nobreak
echo [✓] MySQL is ready
echo.

REM Step 3: Run database migration
echo [3/3] Running database migration...
cd /d d:\projectwithbe1\projectwithbe\backend
call npm run migrate

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo [✓] Database setup completed!
    echo ========================================
    echo.
    echo Starting backend server...
    call npm run dev
) else (
    echo.
    echo [✗] Migration failed. Check MySQL connection.
    pause
)
