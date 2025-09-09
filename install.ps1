# PowerShell installation script for Blockchain Tic-Tac-Toe
param(
    [switch]$Force,
    [switch]$SkipPrerequisites
)

Write-Host "🚀 Installing Blockchain Tic-Tac-Toe on Windows..." -ForegroundColor Green

# Function to check if a command exists
function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

# Function to get version of a command
function Get-CommandVersion {
    param([string]$Command)
    try {
        $version = & $Command --version 2>$null
        return $version
    } catch {
        return "Unknown"
    }
}

# Check prerequisites
if (-not $SkipPrerequisites) {
    Write-Host "Checking prerequisites..." -ForegroundColor Blue
    
    # Check Node.js
    if (-not (Test-Command "node")) {
        Write-Host "❌ Node.js is not installed!" -ForegroundColor Red
        Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
        Write-Host "Required version: 16.0.0 or higher" -ForegroundColor Yellow
        if (-not $Force) {
            Read-Host "Press Enter to exit"
            exit 1
        }
    } else {
        $nodeVersion = Get-CommandVersion "node"
        Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
    }
    
    # Check npm
    if (-not (Test-Command "npm")) {
        Write-Host "❌ npm is not installed!" -ForegroundColor Red
        Write-Host "Please install npm or reinstall Node.js" -ForegroundColor Yellow
        if (-not $Force) {
            Read-Host "Press Enter to exit"
            exit 1
        }
    } else {
        $npmVersion = Get-CommandVersion "npm"
        Write-Host "✅ npm found: $npmVersion" -ForegroundColor Green
    }
    
    # Check Git
    if (-not (Test-Command "git")) {
        Write-Host "⚠️  Git is not installed. Some features may not work." -ForegroundColor Yellow
        Write-Host "Please install Git from https://git-scm.com/" -ForegroundColor Yellow
    } else {
        $gitVersion = Get-CommandVersion "git"
        Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Blue

# Install root dependencies
Write-Host "Installing root dependencies..." -ForegroundColor Yellow
try {
    npm install
    Write-Host "✅ Root dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install root dependencies" -ForegroundColor Red
    if (-not $Force) {
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# Install contract dependencies
Write-Host "Installing contract dependencies..." -ForegroundColor Yellow
try {
    Set-Location "contracts"
    npm install
    Set-Location ".."
    Write-Host "✅ Contract dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install contract dependencies" -ForegroundColor Red
    Set-Location ".."
    if (-not $Force) {
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# Install API dependencies
Write-Host "Installing API dependencies..." -ForegroundColor Yellow
try {
    Set-Location "api"
    npm install
    Set-Location ".."
    Write-Host "✅ API dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install API dependencies" -ForegroundColor Red
    Set-Location ".."
    if (-not $Force) {
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# Install tools dependencies
Write-Host "Installing tools dependencies..." -ForegroundColor Yellow
try {
    Set-Location "tools"
    npm install
    Set-Location ".."
    Write-Host "✅ Tools dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install tools dependencies" -ForegroundColor Red
    Set-Location ".."
    if (-not $Force) {
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "Compiling smart contracts..." -ForegroundColor Blue
try {
    Set-Location "contracts"
    npx hardhat compile
    Set-Location ".."
    Write-Host "✅ Smart contracts compiled" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to compile smart contracts" -ForegroundColor Red
    Set-Location ".."
    if (-not $Force) {
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "✅ Installation completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Make sure MetaMask is installed in your browser" -ForegroundColor White
Write-Host "2. Run: npm start" -ForegroundColor White
Write-Host "3. Open http://localhost:5000 in your browser" -ForegroundColor White
Write-Host "4. Connect your MetaMask wallet" -ForegroundColor White
Write-Host ""
Write-Host "Available commands:" -ForegroundColor Yellow
Write-Host "- npm start          # Start the application" -ForegroundColor White
Write-Host "- npm run stop       # Stop the application" -ForegroundColor White
Write-Host "- npm run clean      # Clean logs and build files" -ForegroundColor White
Write-Host "- npm run reset      # Reset everything" -ForegroundColor White
Write-Host ""
Write-Host "Happy gaming! 🎮" -ForegroundColor Green

if (-not $Force) {
    Read-Host "Press Enter to continue"
}
