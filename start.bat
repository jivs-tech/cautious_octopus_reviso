@echo off
echo Starting Neumorphic Flashcard Revision System...
cd /d "C:\Users\JIYA VYAS\.gemini\antigravity-ide\scratch\inventory-revision-app"

echo Starting Backend Database Server (Port 5000)...
start "Reviso Backend Server" cmd /k "cd backend && node server.js"

echo Starting Frontend Web App (Port 3000)...
start "Reviso Frontend App" cmd /k "cd frontend && npm run dev"

timeout /t 3 >nul
echo Opening Reviso.io in your browser...
start http://localhost:3000/
echo Done! Reviso is running.
