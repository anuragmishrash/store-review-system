@echo off
echo 🌟 Installing Store Review System...
echo.

echo [INFO] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    echo Visit: https://nodejs.org/
    pause
    exit /b 1
)

echo [SUCCESS] Node.js detected: 
node --version

echo [INFO] Checking npm installation...
npm --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo [SUCCESS] npm detected:
npm --version

echo.
echo [INFO] Installing backend dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)
echo [SUCCESS] Backend dependencies installed

echo.
echo [INFO] Installing frontend dependencies...
cd client
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    pause
    exit /b 1
)
cd ..
echo [SUCCESS] Frontend dependencies installed

echo.
echo [INFO] Checking .env file...
if not exist ".env" (
    echo [WARNING] .env file not found. Creating from template...
    (
        echo # Database Configuration ^(Aiven MySQL Cloud^)
        echo DB_HOST=storemyratings-lordgamer-88d5.l.aivencloud.com
        echo DB_PORT=20371
        echo DB_USER=avnadmin
        echo DB_PASSWORD=your_database_password_here
        echo DB_NAME=defaultdb
        echo.
        echo # Security
        echo JWT_SECRET=your_jwt_secret_key_here_change_in_production
        echo.
        echo # Server
        echo PORT=5000
    ) > .env
    echo [SUCCESS] .env file created with default configuration
) else (
    echo [SUCCESS] .env file already exists
)

echo.
echo [INFO] Creating logs directory...
if not exist "logs" mkdir logs
echo [SUCCESS] Logs directory ready

echo.
echo [SUCCESS] Installation complete! 🎉
echo.
echo 📋 Next Steps:
echo 1. Start the backend server:
echo    npm run dev
echo.
echo 2. In a new terminal, start the frontend:
echo    cd client ^&^& npm start
echo.
echo 3. Or use the quick start script:
echo    start.bat
echo.
echo 🌐 Access URLs:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo.
echo 🔑 Demo Accounts:
echo    Admin:        admin@storerating.com / Admin123!
echo    Store Owner:  storeowner@example.com / StoreOwner123!
echo.
echo 📚 Documentation:
echo    API Docs:     docs\API.md
echo    Deployment:   docs\DEPLOYMENT.md
echo    Contributing: CONTRIBUTING.md
echo.
echo [SUCCESS] Happy coding! 🚀
echo.
pause