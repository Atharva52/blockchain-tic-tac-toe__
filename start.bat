@echo off
setlocal enabledelayedexpansion

echo 🚀 Starting Blockchain Tic-Tac-Toe on Windows...

REM Colors for output (Windows 10+)
for /f %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "RED=%ESC%[31m"
set "GREEN=%ESC%[32m"
set "YELLOW=%ESC%[33m"
set "NC=%ESC%[0m"

REM Function to check if a port is in use
:check_port
set port=%1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%port%"') do (
    echo %YELLOW%Port %port% is already in use. Stopping existing process...%NC%
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 /nobreak >nul
)
goto :eof

REM Function to wait for a service to be ready
:wait_for_port
set port=%1
set service=%2
echo %YELLOW%Waiting for %service% on port %port%...%NC%
for /l %%i in (1,1,30) do (
    netstat -an | findstr ":%port%" >nul
    if not errorlevel 1 (
        echo %GREEN%%service% is ready on port %port%%NC%
        goto :eof
    )
    timeout /t 1 /nobreak >nul
)
echo %RED%Timeout waiting for %service% on port %port%%NC%
exit /b 1

REM Kill any existing processes
echo %YELLOW%Cleaning up existing processes...%NC%
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM hardhat.exe >nul 2>&1
timeout /t 3 /nobreak >nul

REM Check and clear ports
call :check_port 8545
call :check_port 3001
call :check_port 5000

REM Start Hardhat node
echo %GREEN%Starting Hardhat node...%NC%
cd contracts
start /B npx hardhat node > ..\hardhat.log 2>&1
cd ..

REM Wait for Hardhat to be ready
call :wait_for_port 8545 "Hardhat node"
if errorlevel 1 (
    echo %RED%Failed to start Hardhat node%NC%
    exit /b 1
)
echo %GREEN%Hardhat node started successfully%NC%

REM Deploy contracts
echo %GREEN%Deploying contracts...%NC%
cd contracts
npx hardhat run scripts/deploy.js --network localhost > ..\deploy.log 2>&1
if errorlevel 1 (
    echo %RED%Contract deployment failed. Check deploy.log%NC%
    exit /b 1
)
cd ..
echo %GREEN%Contracts deployed successfully%NC%

REM Start API server
echo %GREEN%Starting API server...%NC%
cd api
start /B node index.js > ..\api.log 2>&1
cd ..

REM Wait for API to be ready
call :wait_for_port 3001 "API server"
if errorlevel 1 (
    echo %RED%Failed to start API server%NC%
    exit /b 1
)
echo %GREEN%API server started successfully%NC%

REM Start frontend server
echo %GREEN%Starting frontend server...%NC%
cd web
start /B npx serve -l 5000 > ..\frontend.log 2>&1
cd ..

REM Wait for frontend to be ready
call :wait_for_port 5000 "Frontend server"
if errorlevel 1 (
    echo %RED%Failed to start frontend server%NC%
    exit /b 1
)
echo %GREEN%Frontend server started successfully%NC%

echo %GREEN%🎉 All services started successfully!%NC%
echo.
echo %YELLOW%Services:%NC%
echo   Hardhat Node: http://127.0.0.1:8545
echo   API Server:   http://localhost:3001
echo   Frontend:     http://localhost:5000
echo.
echo %YELLOW%Logs:%NC%
echo   Hardhat:      hardhat.log
echo   API:          api.log
echo   Frontend:     frontend.log
echo   Deployment:   deploy.log
echo.
echo %YELLOW%To stop all services:%NC%
echo   stop.bat
echo.
echo %YELLOW%To view logs:%NC%
echo   type hardhat.log    # Hardhat node
echo   type api.log        # API server
echo   type frontend.log   # Frontend server
echo.
echo %GREEN%Open http://localhost:5000 in your browser to play!%NC%

pause

