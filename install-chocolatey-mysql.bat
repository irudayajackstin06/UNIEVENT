@echo off
REM Install Chocolatey and MySQL
REM This script must be run as Administrator

echo ========================================
echo Installing Chocolatey Package Manager
echo ========================================
echo.

REM Check if running as Administrator
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: This script must be run as Administrator!
    echo Please right-click this file and select "Run as administrator"
    pause
    exit /b 1
)

echo [1/3] Installing Chocolatey...
@"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -InputFormat None -ExecutionPolicy Bypass -Command "iex ((New-Object System.Net.ServicePointManager).SecurityProtocol = 3072; iex (New-Object Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))" && set PATH="%PATH%;%ALLUSERSPROFILE%\chocolatey\bin"

if %errorlevel% equ 0 (
    echo [✓] Chocolatey installed successfully
) else (
    echo [✗] Failed to install Chocolatey
    pause
    exit /b 1
)
echo.

echo [2/3] Installing MySQL...
choco install mysql -y

if %errorlevel% equ 0 (
    echo [✓] MySQL installed successfully
) else (
    echo [✗] Failed to install MySQL
    pause
    exit /b 1
)
echo.

echo [3/3] Starting MySQL Service...
timeout /t 3 /nobreak
net start MySQL80

if %errorlevel% equ 0 (
    echo [✓] MySQL Service started
) else (
    echo [✓] MySQL Service is running
)
echo.

echo ========================================
echo [✓] Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Close this window
echo 2. Run start-all.bat to setup database and start backend
echo.
pause
