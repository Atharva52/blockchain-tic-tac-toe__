@echo off
setlocal enabledelayedexpansion

echo 🚀 Installing Blockchain Tic-Tac-Toe on Windows...

REM Colors for output (Windows 10+)
for /f %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "RED=%ESC%[31m"
set "GREEN=%ESC%[32m"
set "YELLOW=%ESC%[33m"
set "BLUE=%ESC%[34m"
set "NC=%ESC%[0m"

echo %BLUE%Checking prerequisites...%NC%

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo %RED%Node.js is not installed!%NC%
    echo %YELLOW%Please install Node.js from https://nodejs.org/%NC%
    echo %YELLOW%Required version: 16.0.0 or higher%NC%
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo %GREEN%Node.js found: %NODE_VERSION%%NC%
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo %RED%npm is not installed!%NC%
    echo %YELLOW%Please install npm or reinstall Node.js%NC%
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo %GREEN%npm found: %NPM_VERSION%%NC%
)

REM Check if Git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo %YELLOW%Git is not installed. Some features may not work.%NC%
    echo %YELLOW%Please install Git from https://git-scm.com/%NC%
) else (
    for /f "tokens=*" %%i in ('git --version') do set GIT_VERSION=%%i
    echo %GREEN%Git found: %GIT_VERSION%%NC%
)

echo.
echo %BLUE%Installing dependencies...%NC%

REM Install root dependencies
echo %YELLOW%Installing root dependencies...%NC%
npm install
if errorlevel 1 (
    echo %RED%Failed to install root dependencies%NC%
    pause
    exit /b 1
)

REM Install contract dependencies
echo %YELLOW%Installing contract dependencies...%NC%
cd contracts
npm install
if errorlevel 1 (
    echo %RED%Failed to install contract dependencies%NC%
    cd ..
    pause
    exit /b 1
)
cd ..

REM Install API dependencies
echo %YELLOW%Installing API dependencies...%NC%
cd api
npm install
if errorlevel 1 (
    echo %RED%Failed to install API dependencies%NC%
    cd ..
    pause
    exit /b 1
)
cd ..

REM Install tools dependencies
echo %YELLOW%Installing tools dependencies...%NC%
cd tools
npm install
if errorlevel 1 (
    echo %RED%Failed to install tools dependencies%NC%
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo %BLUE%Compiling smart contracts...%NC%
cd contracts
npx hardhat compile
if errorlevel 1 (
    echo %RED%Failed to compile smart contracts%NC%
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo %GREEN%✅ Installation completed successfully!%NC%
echo.
echo %YELLOW%Next steps:%NC%
echo 1. Make sure MetaMask is installed in your browser
echo 2. Run: npm start
echo 3. Open http://localhost:5000 in your browser
echo 4. Connect your MetaMask wallet
echo.
echo %YELLOW%Available commands:%NC%
echo - npm start          # Start the application
echo - npm run stop       # Stop the application
echo - npm run clean      # Clean logs and build files
echo - npm run reset      # Reset everything
echo.
echo %GREEN%Happy gaming! 🎮%NC%

pause
