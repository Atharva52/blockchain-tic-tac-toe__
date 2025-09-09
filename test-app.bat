@echo off
setlocal enabledelayedexpansion

echo 🧪 Testing Blockchain Tic-Tac-Toe Application...

REM Colors for output (Windows 10+)
for /f %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "RED=%ESC%[31m"
set "GREEN=%ESC%[32m"
set "YELLOW=%ESC%[33m"
set "BLUE=%ESC%[34m"
set "NC=%ESC%[0m"

set "TEST_PASSED=0"
set "TEST_FAILED=0"

REM Function to run test
:run_test
set test_name=%1
set test_command=%2
echo %BLUE%Testing: %test_name%%NC%
%test_command% >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ FAILED: %test_name%%NC%
    set /a TEST_FAILED+=1
) else (
    echo %GREEN%✅ PASSED: %test_name%%NC%
    set /a TEST_PASSED+=1
)
goto :eof

echo %YELLOW%Running comprehensive tests...%NC%
echo.

REM Test 1: Check Node.js
call :run_test "Node.js Installation" "node --version"

REM Test 2: Check npm
call :run_test "npm Installation" "npm --version"

REM Test 3: Check Git
call :run_test "Git Installation" "git --version"

REM Test 4: Check if dependencies are installed
call :run_test "Root Dependencies" "npm list --depth=0"
call :run_test "Contract Dependencies" "cd contracts && npm list --depth=0"
call :run_test "API Dependencies" "cd api && npm list --depth=0"
call :run_test "Tools Dependencies" "cd tools && npm list --depth=0"

REM Test 5: Check if contracts compile
call :run_test "Contract Compilation" "cd contracts && npx hardhat compile"

REM Test 6: Check if API can start (without actually starting)
call :run_test "API Syntax Check" "cd api && node -c index.js"

REM Test 7: Check if frontend files exist
call :run_test "Frontend Files" "if exist web\\index.html (exit 0) else (exit 1)"

REM Test 8: Check if scripts exist
call :run_test "Start Scripts" "if exist start.bat (exit 0) else (exit 1)"
call :run_test "Stop Scripts" "if exist stop.bat (exit 0) else (exit 1)"
call :run_test "Install Scripts" "if exist install.bat (exit 0) else (exit 1)"

REM Test 9: Check if environment files exist
call :run_test "Environment Template" "if exist env.example (exit 0) else (exit 1)"

REM Test 10: Check if documentation exists
call :run_test "Documentation" "if exist README.md (exit 0) else (exit 1)"

echo.
echo %BLUE%Test Results Summary:%NC%
echo %GREEN%✅ Passed: %TEST_PASSED%%NC%
echo %RED%❌ Failed: %TEST_FAILED%%NC%

if %TEST_FAILED% EQU 0 (
    echo.
    echo %GREEN%🎉 All tests passed! Application is ready to run.%NC%
    echo %YELLOW%You can now run: npm start%NC%
) else (
    echo.
    echo %RED%⚠️  Some tests failed. Please fix the issues before running the application.%NC%
    echo %YELLOW%Run: npm run install:all%NC%
)

echo.
pause
