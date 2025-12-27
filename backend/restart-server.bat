@echo off
echo ========================================
echo   HealthSphere Backend Server Restart
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

REM Check for .env file
if not exist .env (
    echo [WARNING] .env file not found!
    echo Creating default .env file...
    (
        echo PORT=5000
        echo NODE_ENV=development
        echo MONGODB_URI=mongodb://localhost:27017/healthsphere
        echo JWT_SECRET=healthsphere-super-secret-jwt-key-change-this-in-production-2024
        echo JWT_EXPIRES_IN=90d
        echo FRONTEND_URL=http://localhost:3000
    ) > .env
    echo .env file created with default values.
    echo.
)

REM Kill any existing Node processes on port 5000 (optional)
echo Checking for existing server on port 5000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000 ^| findstr LISTENING') do (
    echo Found process %%a using port 5000
    echo Killing process...
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 >nul
)

echo.
echo Starting backend server...
echo Press Ctrl+C to stop the server
echo.

REM Start the server
npm run dev

pause

