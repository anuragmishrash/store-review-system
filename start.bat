@echo off
echo 🚀 Starting Store Review System...
echo.

echo [INFO] Checking if dependencies are installed...
if not exist "node_modules" (
    echo [WARNING] Backend dependencies not found. Running installation...
    call npm install
)

if not exist "client\node_modules" (
    echo [WARNING] Frontend dependencies not found. Running installation...
    cd client && call npm install && cd ..
)

echo [INFO] Starting backend server on port 5000...
start "Store Review System - Backend" cmd /k "npm run dev"

echo [INFO] Waiting for backend to initialize...
timeout /t 5 /nobreak > nul

echo [INFO] Starting frontend server on port 3000...
start "Store Review System - Frontend" cmd /k "cd client && npm start"

echo.
echo [SUCCESS] Both servers are starting up! 🎉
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
echo 💡 Tips:
echo    - Both servers will open in separate command windows
echo    - Close the command windows to stop the servers
echo    - Check the console output for any errors
echo.
echo [SUCCESS] Servers are running! Happy coding! 🚀
echo.
pause