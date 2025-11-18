@echo off
REM Quick start script for running both frontend and backend (Windows)

echo.
echo ======================================
echo  Campus Event Hub - Full Stack Startup
echo ======================================
echo.

REM Start backend
echo Starting backend on port 5000...
start cmd /k "cd backend && npm start"
timeout /t 3

echo.
echo Starting frontend on port 5173...
start cmd /k "npm run dev"

echo.
echo ======================================
echo  ^! Both servers are starting!
echo ======================================
echo.
echo Frontend:  http://localhost:5173
echo Backend:   http://localhost:5000
echo.
echo Both command windows will stay open.
echo Close each window to stop the respective server.
echo ======================================
echo.

pause
