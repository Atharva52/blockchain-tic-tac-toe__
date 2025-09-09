# PowerShell script for stopping Blockchain Tic-Tac-Toe
param(
    [switch]$Force
)

Write-Host "🛑 Stopping Blockchain Tic-Tac-Toe..." -ForegroundColor Yellow

# Function to stop service by PID file
function Stop-ServiceByPid {
    param(
        [string]$ServiceName,
        [string]$PidFile
    )
    
    if (Test-Path $PidFile) {
        $pid = Get-Content $PidFile -ErrorAction SilentlyContinue
        if ($pid) {
            try {
                $job = Get-Job -Id $pid -ErrorAction SilentlyContinue
                if ($job) {
                    Write-Host "Stopping $ServiceName (Job ID: $pid)..." -ForegroundColor Yellow
                    Stop-Job -Id $pid -ErrorAction SilentlyContinue
                    Remove-Job -Id $pid -ErrorAction SilentlyContinue
                    Write-Host "$ServiceName stopped" -ForegroundColor Green
                } else {
                    Write-Host "$ServiceName not running" -ForegroundColor Yellow
                }
            } catch {
                Write-Host "Error stopping $ServiceName" -ForegroundColor Red
            }
        }
        Remove-Item $PidFile -ErrorAction SilentlyContinue
    } else {
        Write-Host "No PID file found for $ServiceName" -ForegroundColor Yellow
    }
}

# Stop services by name (fallback)
Write-Host "Stopping services by name..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process -Name "hardhat" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# Stop services by PID files
Stop-ServiceByPid -ServiceName "Hardhat node" -PidFile ".hardhat.pid"
Stop-ServiceByPid -ServiceName "API server" -PidFile ".api.pid"
Stop-ServiceByPid -ServiceName "Frontend server" -PidFile ".frontend.pid"

# Wait for processes to fully stop
Start-Sleep -Seconds 3

# Check if ports are free
Write-Host "Checking ports..." -ForegroundColor Yellow
$ports = @(8545, 3001, 5000)
foreach ($port in $ports) {
    $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "Port $port still in use, force killing..." -ForegroundColor Red
        $connection | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    } else {
        Write-Host "Port $port is free" -ForegroundColor Green
    }
}

Write-Host "✅ All services stopped successfully!" -ForegroundColor Green

if (-not $Force) {
    Write-Host "Press any key to continue..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

