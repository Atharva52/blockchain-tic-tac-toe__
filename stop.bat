@echo off
setlocal enabledelayedexpansion

echo 🛑 Stopping Blockchain Tic-Tac-Toe...

REM Colors for output (Windows 10+)
for /f %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "RED=%ESC%[31m"
set "GREEN=%ESC%[32m"
set "YELLOW=%ESC%[33m"
set "NC=%ESC%[0m"

REM Stop services by name
echo %YELLOW%Stopping services by name...%NC%
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM hardhat.exe >nul 2>&1

REM Wait for processes to fully stop
timeout /t 3 /nobreak >nul

REM Check if ports are free
echo %YELLOW%Checking ports...%NC%
for %%p in (8545 3001 5000) do (
    netstat -an | findstr ":%%p" >nul
    if not errorlevel 1 (
        echo %RED%Port %%p still in use, force killing...%NC%
        for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%%p"') do (
            taskkill /F /PID %%a >nul 2>&1
        )
    ) else (
        echo %GREEN%Port %%p is free%NC%
    )
)

echo %GREEN%✅ All services stopped successfully!%NC%
pause

