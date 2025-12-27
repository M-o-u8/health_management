@echo off
echo ========================================
echo Starting HealthSphere Backend Server
echo ========================================
echo.

REM Check if .env file exists
if not exist .env (
    echo [WARNING] .env file not found!
    echo Creating .env file with default values...
    (
        echo PORT=5000
        echo NODE_ENV=development
        echo MONGODB_URI=mongodb://localhost:27017/healthsphere
        echo JWT_SECRET=healthsphere-super-secret-jwt-key-change-this-in-production-2024
        echo JWT_EXPIRES_IN=90d
    ) > .env
    echo .env file created!
    echo.
)

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

echo Checking MongoDB connection...
echo Testing connection to MongoDB on port 27017...
powershell -Command "Test-NetConnection -ComputerName localhost -Port 27017 -InformationLevel Quiet" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] MongoDB is not running on port 27017!
    echo.
    echo Options:
    echo 1. Start MongoDB service (if installed):
    echo    - Run: start-mongodb.bat (as Administrator)
    echo    - Or: net start MongoDB (as Administrator)
    echo.
    echo 2. Use MongoDB Atlas (cloud - free):
    echo    - Sign up: https://www.mongodb.com/cloud/atlas
    echo    - Get connection string and update MONGODB_URI in .env
    echo.
    echo 3. Install MongoDB:
    echo    - Download: https://www.mongodb.com/try/download/community
    echo.
    echo The server will attempt to connect and retry automatically.
    echo See SETUP_MONGODB.md for detailed instructions.
    echo.
    timeout /t 3 >nul
) else (
    echo ✅ MongoDB is running!
    echo.
)

echo Installing dependencies (if needed)...
call npm install
echo.

echo Starting server...
echo.
echo ========================================
echo Backend will run on: http://localhost:5000
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

