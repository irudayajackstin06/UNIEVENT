#!/bin/bash
# Quick start script for running both frontend and backend

echo "🚀 Campus Event Hub - Full Stack Startup"
echo "========================================"
echo ""

# Check if backend is running
echo "Checking backend..."
if lsof -i :5000 > /dev/null 2>&1; then
    echo "✅ Backend is already running on port 5000"
else
    echo "Starting backend..."
    cd backend
    npm start &
    BACKEND_PID=$!
    cd ..
    echo "✅ Backend started (PID: $BACKEND_PID)"
fi

echo ""

# Check if frontend is running
echo "Checking frontend..."
if lsof -i :5173 > /dev/null 2>&1; then
    echo "✅ Frontend is already running on port 5173"
else
    echo "Starting frontend..."
    npm run dev &
    FRONTEND_PID=$!
    echo "✅ Frontend started (PID: $FRONTEND_PID)"
fi

echo ""
echo "========================================"
echo "✨ Both servers are running!"
echo ""
echo "📱 Frontend: http://localhost:5173"
echo "⚙️  Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop"
echo "========================================"
echo ""

# Keep the script running
wait
