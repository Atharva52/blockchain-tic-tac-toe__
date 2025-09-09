# PowerShell script for starting Blockchain Tic-Tac-Toe
param(
    [switch]$Verbose
)

Write-Host "🚀 Starting Blockchain Tic-Tac-Toe on Windows..." -ForegroundColor Green

# Function to check if a port is in use
function Test-Port {
    param([int]$Port)
    
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "Port $Port is already in use. Stopping existing process..." -ForegroundColor Yellow
        $processId = $connection.OwningProcess
        Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
    }
}

# Function to wait for a service to be ready
function Wait-ForPort {
    param(
        [int]$Port,
        [string]$ServiceName,
        [int]$TimeoutSeconds = 30
    )
    
    Write-Host "Waiting for $ServiceName on port $Port..." -ForegroundColor Yellow
    
    for ($i = 1; $i -le $TimeoutSeconds; $i++) {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        if ($connection) {
            Write-Host "$ServiceName is ready on port $Port" -ForegroundColor Green
            return $true
        }
        Start-Sleep -Seconds 1
    }
    
    Write-Host "Timeout waiting for $ServiceName on port $Port" -ForegroundColor Red
    return $false
}

# Kill any existing processes
Write-Host "Cleaning up existing processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process -Name "hardhat" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 3

# Check and clear ports
Test-Port -Port 8545
Test-Port -Port 3001
Test-Port -Port 5000

# Start Hardhat node
Write-Host "Starting Hardhat node..." -ForegroundColor Green
Set-Location "contracts"
$hardhatJob = Start-Job -ScriptBlock { npx hardhat node > ../hardhat.log 2>&1 }
Set-Location ".."

# Wait for Hardhat to be ready
if (-not (Wait-ForPort -Port 8545 -ServiceName "Hardhat node")) {
    Write-Host "Failed to start Hardhat node" -ForegroundColor Red
    exit 1
}
Write-Host "Hardhat node started successfully" -ForegroundColor Green

# Deploy contracts
Write-Host "Deploying contracts..." -ForegroundColor Green
Set-Location "contracts"
try {
    npx hardhat run scripts/deploy.js --network localhost > ../deploy.log 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Contract deployment failed"
    }
} catch {
    Write-Host "Contract deployment failed. Check deploy.log" -ForegroundColor Red
    Set-Location ".."
    exit 1
}
Set-Location ".."
Write-Host "Contracts deployed successfully" -ForegroundColor Green

# Start API server
Write-Host "Starting API server..." -ForegroundColor Green
Set-Location "api"
$apiJob = Start-Job -ScriptBlock { node index.js > ../api.log 2>&1 }
Set-Location ".."

# Wait for API to be ready
if (-not (Wait-ForPort -Port 3001 -ServiceName "API server")) {
    Write-Host "Failed to start API server" -ForegroundColor Red
    exit 1
}
Write-Host "API server started successfully" -ForegroundColor Green

# Start frontend server
Write-Host "Starting frontend server..." -ForegroundColor Green
Set-Location "web"
$frontendJob = Start-Job -ScriptBlock { npx serve -l 5000 > ../frontend.log 2>&1 }
Set-Location ".."

# Wait for frontend to be ready
if (-not (Wait-ForPort -Port 5000 -ServiceName "Frontend server")) {
    Write-Host "Failed to start frontend server" -ForegroundColor Red
    exit 1
}
Write-Host "Frontend server started successfully" -ForegroundColor Green

# Save job IDs for cleanup
$hardhatJob.Id | Out-File -FilePath ".hardhat.pid" -Encoding ASCII
$apiJob.Id | Out-File -FilePath ".api.pid" -Encoding ASCII
$frontendJob.Id | Out-File -FilePath ".frontend.pid" -Encoding ASCII

Write-Host "🎉 All services started successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Services:" -ForegroundColor Yellow
Write-Host "  Hardhat Node: http://127.0.0.1:8545" -ForegroundColor White
Write-Host "  API Server:   http://localhost:3001" -ForegroundColor White
Write-Host "  Frontend:     http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "Logs:" -ForegroundColor Yellow
Write-Host "  Hardhat:      hardhat.log" -ForegroundColor White
Write-Host "  API:          api.log" -ForegroundColor White
Write-Host "  Frontend:     frontend.log" -ForegroundColor White
Write-Host "  Deployment:   deploy.log" -ForegroundColor White
Write-Host ""
Write-Host "To stop all services:" -ForegroundColor Yellow
Write-Host "  .\stop.ps1" -ForegroundColor White
Write-Host ""
Write-Host "To view logs:" -ForegroundColor Yellow
Write-Host "  Get-Content hardhat.log -Wait    # Hardhat node" -ForegroundColor White
Write-Host "  Get-Content api.log -Wait        # API server" -ForegroundColor White
Write-Host "  Get-Content frontend.log -Wait   # Frontend server" -ForegroundColor White
Write-Host ""
Write-Host "Open http://localhost:5000 in your browser to play!" -ForegroundColor Green

if (-not $Verbose) {
    Write-Host "Press any key to continue..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

