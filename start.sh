#!/bin/bash

echo "🚀 Starting Blockchain Tic-Tac-Toe..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo -e "${RED}Port $1 is already in use. Stopping existing process...${NC}"
        lsof -ti:$1 | xargs kill -9 2>/dev/null || true
        sleep 2
    fi
}

# Function to wait for a service to be ready
wait_for_port() {
    local port=$1
    local service=$2
    echo -e "${YELLOW}Waiting for $service on port $port...${NC}"
    for i in {1..30}; do
        if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
            echo -e "${GREEN}$service is ready on port $port${NC}"
            return 0
        fi
        sleep 1
    done
    echo -e "${RED}Timeout waiting for $service on port $port${NC}"
    return 1
}

# Kill any existing processes
echo -e "${YELLOW}Cleaning up existing processes...${NC}"
pkill -f "hardhat node" 2>/dev/null || true
pkill -f "node index.js" 2>/dev/null || true
pkill -f "npx serve" 2>/dev/null || true

# Wait for processes to stop
sleep 3

# Check and clear ports
check_port 8545
check_port 3001
check_port 5000

echo -e "${GREEN}Starting Hardhat node...${NC}"
cd contracts
nohup npx hardhat node > ../hardhat.log 2>&1 &
HARDHAT_PID=$!
cd ..

# Wait for Hardhat to be ready
if wait_for_port 8545 "Hardhat node"; then
    echo -e "${GREEN}Hardhat node started successfully${NC}"
else
    echo -e "${RED}Failed to start Hardhat node${NC}"
    exit 1
fi

echo -e "${GREEN}Deploying contracts...${NC}"
cd contracts
npx hardhat run scripts/deploy.js --network localhost > ../deploy.log 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}Contracts deployed successfully${NC}"
else
    echo -e "${RED}Contract deployment failed. Check deploy.log${NC}"
    exit 1
fi
cd ..

echo -e "${GREEN}Starting API server...${NC}"
cd api
nohup node index.js > ../api.log 2>&1 &
API_PID=$!
cd ..

# Wait for API to be ready
if wait_for_port 3001 "API server"; then
    echo -e "${GREEN}API server started successfully${NC}"
else
    echo -e "${RED}Failed to start API server${NC}"
    exit 1
fi

echo -e "${GREEN}Starting frontend server...${NC}"
cd web
nohup npx serve -l 5000 > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to be ready
if wait_for_port 5000 "Frontend server"; then
    echo -e "${GREEN}Frontend server started successfully${NC}"
else
    echo -e "${RED}Failed to start frontend server${NC}"
    exit 1
fi

# Save PIDs for easy cleanup
echo $HARDHAT_PID > .hardhat.pid
echo $API_PID > .api.pid
echo $FRONTEND_PID > .frontend.pid

echo -e "${GREEN}🎉 All services started successfully!${NC}"
echo ""
echo -e "${YELLOW}Services:${NC}"
echo -e "  Hardhat Node: http://127.0.0.1:8545 (PID: $HARDHAT_PID)"
echo -e "  API Server:   http://localhost:3001 (PID: $API_PID)"
echo -e "  Frontend:     http://localhost:5000 (PID: $FRONTEND_PID)"
echo ""
echo -e "${YELLOW}Logs:${NC}"
echo -e "  Hardhat:      hardhat.log"
echo -e "  API:          api.log"
echo -e "  Frontend:     frontend.log"
echo -e "  Deployment:   deploy.log"
echo ""
echo -e "${YELLOW}To stop all services:${NC}"
echo -e "  ./stop.sh"
echo ""
echo -e "${YELLOW}To view logs:${NC}"
echo -e "  tail -f hardhat.log    # Hardhat node"
echo -e "  tail -f api.log        # API server"
echo -e "  tail -f frontend.log   # Frontend server"
echo ""
echo -e "${GREEN}Open http://localhost:5000 in your browser to play!${NC}" 