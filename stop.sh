#!/bin/bash

echo "🛑 Stopping Blockchain Tic-Tac-Toe..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to stop service by PID file
stop_service() {
    local service_name=$1
    local pid_file=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if [ ! -z "$pid" ] && ps -p $pid > /dev/null 2>&1; then
            echo -e "${YELLOW}Stopping $service_name (PID: $pid)...${NC}"
            kill $pid 2>/dev/null || true
            sleep 2
            if ps -p $pid > /dev/null 2>&1; then
                echo -e "${YELLOW}Force killing $service_name...${NC}"
                kill -9 $pid 2>/dev/null || true
            fi
            echo -e "${GREEN}$service_name stopped${NC}"
        else
            echo -e "${YELLOW}$service_name not running${NC}"
        fi
        rm -f "$pid_file"
    else
        echo -e "${YELLOW}No PID file found for $service_name${NC}"
    fi
}

# Stop services by name (fallback)
echo -e "${YELLOW}Stopping services by name...${NC}"
pkill -f "hardhat node" 2>/dev/null || true
pkill -f "node index.js" 2>/dev/null || true
pkill -f "npx serve" 2>/dev/null || true

# Stop services by PID files
stop_service "Hardhat node" ".hardhat.pid"
stop_service "API server" ".api.pid"
stop_service "Frontend server" ".frontend.pid"

# Wait for processes to fully stop
sleep 3

# Check if ports are free
echo -e "${YELLOW}Checking ports...${NC}"
for port in 8545 3001 5000; do
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${RED}Port $port still in use, force killing...${NC}"
        lsof -ti:$port | xargs kill -9 2>/dev/null || true
    else
        echo -e "${GREEN}Port $port is free${NC}"
    fi
done

echo -e "${GREEN}✅ All services stopped successfully!${NC}" 