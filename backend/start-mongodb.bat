@echo off
echo ========================================
echo Starting MongoDB Service
echo ========================================
echo.

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] This script must be run as Administrator!
    echo.
    echo Right-click and select "Run as administrator"
    pause
    exit /b 1
)

echo Checking MongoDB service...
sc query MongoDB >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] MongoDB service not found!
    echo.
    echo MongoDB is not installed on this system.
    echo.
    echo Please install MongoDB from:
    echo https://www.mongodb.com/try/download/community
    echo.
    echo OR use MongoDB Atlas (cloud - free):
    echo https://www.mongodb.com/cloud/atlas
    echo.
    pause
    exit /b 1
)

echo Starting MongoDB service...
net start MongoDB

if %errorLevel% equ 0 (
    echo.
    echo ✅ MongoDB service started successfully!
    echo.
    echo You can now start the backend server:
    echo   cd backend
    echo   npm run dev
    echo.
) else (
    echo.
    echo ⚠️  MongoDB service might already be running
    echo    or there was an error starting it.
    echo.
    echo Checking service status...
    sc query MongoDB | findstr "STATE"
    echo.
)

pause

