@echo off
REM Start MySQL Service
echo Starting MySQL Service...
net start MySQL80
if %errorlevel% equ 0 (
    echo MySQL Service started successfully!
    pause
) else (
    echo Failed to start MySQL. Make sure you're running this as Administrator.
    pause
)
