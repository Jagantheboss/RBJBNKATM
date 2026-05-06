@echo off
echo ==============================================
echo Installing Python Dependencies (if needed)...
echo ==============================================
pip install flask flask-cors bcrypt

echo.
echo ==============================================
echo Starting Backend Server...
echo ==============================================
start "RBJ Bank - Backend (Python Flask)" cmd /k "python app.py"

echo.
echo ==============================================
echo Starting Frontend Server...
echo ==============================================
start "RBJ Bank - Frontend" cmd /k "python -m http.server 8000"

echo.
echo ==============================================
echo Opening Browser...
echo ==============================================
timeout /t 2 /nobreak > nul
start http://localhost:8000

echo Done! The ATM Banking System is now running.
echo You can close this window.
pause
