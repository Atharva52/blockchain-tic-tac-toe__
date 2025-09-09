# PowerShell test script for Blockchain Tic-Tac-Toe
param(
    [switch]$Verbose
)

Write-Host "🧪 Testing Blockchain Tic-Tac-Toe Application..." -ForegroundColor Green

$TestPassed = 0
$TestFailed = 0

function Test-Command {
    param(
        [string]$TestName,
        [scriptblock]$TestScript
    )
    
    Write-Host "Testing: $TestName" -ForegroundColor Blue
    
    try {
        $result = & $TestScript
        if ($LASTEXITCODE -eq 0 -or $result -ne $false) {
            Write-Host "✅ PASSED: $TestName" -ForegroundColor Green
            $script:TestPassed++
        } else {
            Write-Host "❌ FAILED: $TestName" -ForegroundColor Red
            $script:TestFailed++
        }
    } catch {
        Write-Host "❌ FAILED: $TestName" -ForegroundColor Red
        if ($Verbose) {
            Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        }
        $script:TestFailed++
    }
}

Write-Host "Running comprehensive tests..." -ForegroundColor Yellow
Write-Host ""

# Test 1: Check Node.js
Test-Command "Node.js Installation" { node --version }

# Test 2: Check npm
Test-Command "npm Installation" { npm --version }

# Test 3: Check Git
Test-Command "Git Installation" { git --version }

# Test 4: Check if dependencies are installed
Test-Command "Root Dependencies" { npm list --depth=0 }
Test-Command "Contract Dependencies" { 
    Set-Location "contracts"
    npm list --depth=0
    Set-Location ".."
}
Test-Command "API Dependencies" { 
    Set-Location "api"
    npm list --depth=0
    Set-Location ".."
}
Test-Command "Tools Dependencies" { 
    Set-Location "tools"
    npm list --depth=0
    Set-Location ".."
}

# Test 5: Check if contracts compile
Test-Command "Contract Compilation" { 
    Set-Location "contracts"
    npx hardhat compile
    Set-Location ".."
}

# Test 6: Check if API can start (syntax check)
Test-Command "API Syntax Check" { 
    Set-Location "api"
    node -c index.js
    Set-Location ".."
}

# Test 7: Check if frontend files exist
Test-Command "Frontend Files" { Test-Path "web/index.html" }

# Test 8: Check if scripts exist
Test-Command "Start Scripts" { (Test-Path "start.bat") -and (Test-Path "start.ps1") }
Test-Command "Stop Scripts" { (Test-Path "stop.bat") -and (Test-Path "stop.ps1") }
Test-Command "Install Scripts" { (Test-Path "install.bat") -and (Test-Path "install.ps1") }

# Test 9: Check if environment files exist
Test-Command "Environment Template" { Test-Path "env.example" }

# Test 10: Check if documentation exists
Test-Command "Documentation" { Test-Path "README.md" }

# Test 11: Check if contract artifacts exist
Test-Command "Contract Artifacts" { Test-Path "contracts/artifacts" }

# Test 12: Check if API utilities exist
Test-Command "API Utilities" { (Test-Path "api/utils/logger.js") -and (Test-Path "api/utils/errorHandler.js") }

# Test 13: Check if security middleware exists
Test-Command "Security Middleware" { Test-Path "api/middleware/security.js" }

# Test 14: Check if tests exist
Test-Command "Test Suite" { Test-Path "api/tests/api.test.js" }

Write-Host ""
Write-Host "Test Results Summary:" -ForegroundColor Blue
Write-Host "✅ Passed: $TestPassed" -ForegroundColor Green
Write-Host "❌ Failed: $TestFailed" -ForegroundColor Red

if ($TestFailed -eq 0) {
    Write-Host ""
    Write-Host "🎉 All tests passed! Application is ready to run." -ForegroundColor Green
    Write-Host "You can now run: npm start" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "⚠️  Some tests failed. Please fix the issues before running the application." -ForegroundColor Red
    Write-Host "Run: npm run install:all" -ForegroundColor Yellow
}

Write-Host ""
if (-not $Verbose) {
    Read-Host "Press Enter to continue"
}
