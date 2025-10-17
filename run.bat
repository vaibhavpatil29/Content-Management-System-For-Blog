@echo off
echo ======================================
echo   Blog CMS - Starting Server
echo ======================================
echo.
echo Installing dependencies...
pip install -r requirements.txt
echo.
echo Starting Flask application...
echo Server will be available at: http://127.0.0.1:5000
echo.
echo Press CTRL+C to stop the server
echo.
python app.py
pause
