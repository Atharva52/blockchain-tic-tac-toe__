# 🎮 Blockchain Tic-Tac-Toe

### A Production-Ready Decentralized Gaming Platform with On-Chain Token Integration

---

## 📸 Screenshots

<p align="center">
  <img src="assests/screenShot.png" alt="Successful Payout Screenshot" width="500"/>
</p>

---

## ✨ Key Features

- **On-Chain Staking:** Players stake Game Tokens (GT) before a match to start the game.
- **Automated Matchmaking:** The system automatically pairs players and starts the game.
- **On-Chain Payouts:** The winner automatically receives a payout of 2x the staked GT, recorded on the blockchain.
- **Token Integration:** The platform features a two-token economy with GT and MockUSDT for purchasing game tokens.
- **Transaction Proof:** A successful payout provides a transaction hash and a link to a block explorer for on-chain verification.
- **Production Ready:** Comprehensive error handling, logging, security measures, and Windows compatibility.

---

## 🛠️ Tech Stack & Architecture

This project is a full-stack decentralized application (dApp) built on a robust architecture that separates the frontend, backend, and on-chain logic.

### Smart Contracts
- **Solidity:** The core logic is implemented in Solidity for the Ethereum Virtual Machine (EVM).
- **Hardhat:** Used for local development, testing, and deployment of smart contracts.
- **OpenZeppelin:** Security-audited smart contract libraries.

### Backend API
- **Node.js & Express:** Provides a secure API gateway for the frontend.
- **Ethers.js:** The primary library for interacting with the blockchain, including server-side signing and transaction management.
- **Security:** Rate limiting, CORS, input validation, and error handling.

### Frontend
- **HTML5, CSS3, JavaScript:** The core technologies for the game's user interface.
- **Ethers.js:** Used to connect to MetaMask and display real-time wallet information.
- **Responsive Design:** Modern, mobile-friendly interface.

---

## 🚀 Quick Start (Windows)

### Prerequisites

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **MetaMask** browser extension
- **Windows 10/11** (PowerShell 5.1+ or Windows Terminal)

### One-Command Startup (Recommended)

```powershell
# Clone the repository
git clone <repository-url>
cd Blockchain-Tic-Tac-Toe

# Install all dependencies
npm run install:all

# Start everything with one command
npm start
# OR
start.bat
# OR (PowerShell)
.\start.ps1
```

### Alternative Startup Methods

#### Method 1: Batch File (Windows CMD)
```cmd
start.bat
```

#### Method 2: PowerShell Script
```powershell
.\start.ps1
```

#### Method 3: Manual Startup
```powershell
# Terminal 1: Start Hardhat node
cd contracts
npx hardhat node

# Terminal 2: Deploy contracts
cd contracts
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Start API server
cd api
npm start

# Terminal 4: Start frontend
cd web
npx serve -l 5000
```

### Stop All Services

```powershell
# Stop everything
npm run stop
# OR
stop.bat
# OR (PowerShell)
.\stop.ps1
```

---

## 🎮 How to Play

1. **Connect Wallet:** Open http://localhost:5000 and connect MetaMask to localhost:8545
2. **Buy GT:** Click "Buy GT" button to purchase Game Tokens with USDT
3. **Play Game:** The app automatically simulates matchmaking and starts a game
4. **Win & Collect:** Win the game to see simulated payout with transaction hash

---

## 📁 Project Structure

```
Blockchain-Tic-Tac-Toe/
├── contracts/          # Smart contracts and deployment
│   ├── src/           # Solidity source files
│   ├── scripts/       # Deployment scripts
│   ├── artifacts/     # Compiled contracts
│   └── package.json   # Contract dependencies
├── api/               # Backend API server
│   ├── index.js       # Main API server
│   ├── package.json   # API dependencies
│   └── .env           # API configuration
├── web/               # Frontend application
│   ├── index.html     # Main HTML file
│   ├── game.js        # Game logic
│   ├── style.css      # Styling
│   └── deployed-contracts.js # Contract addresses
├── tools/             # Leaderboard and utilities
├── start.bat          # Windows batch startup script
├── start.ps1          # PowerShell startup script
├── stop.bat           # Windows batch stop script
├── stop.ps1           # PowerShell stop script
├── package.json       # Root package configuration
└── README.md          # This file
```

---

## 🔧 Configuration

### Environment Variables

The application uses environment variables for configuration. After deployment, a `.env` file is automatically created with the correct contract addresses.

Key configuration options:
- `RPC_URL`: Blockchain RPC endpoint
- `API_PORT`: API server port (default: 3001)
- `CORS_ORIGIN`: Allowed CORS origins
- `LOG_LEVEL`: Logging level (info, debug, error)

### Contract Addresses

Contract addresses are automatically updated after deployment in:
- `web/deployed-contracts.js`
- `web/deployed-contracts.json`
- `.env` files

---

## 🛡️ Security Features

- **Input Validation:** All API endpoints validate input data
- **Rate Limiting:** API endpoints are rate-limited to prevent abuse
- **CORS Protection:** Configured CORS for secure cross-origin requests
- **Error Handling:** Comprehensive error handling and logging
- **Environment Variables:** Sensitive data stored in environment variables
- **Smart Contract Security:** Uses OpenZeppelin's audited contracts

---

## 📊 API Endpoints

### Health & Info
- `GET /health` - Health check
- `GET /api/contracts` - Get contract addresses

### Game Operations
- `POST /api/buy-gt` - Purchase Game Tokens
- `POST /api/create-match` - Create a new match
- `POST /api/match/result` - Submit match result
- `GET /api/balances/:address` - Get user balances

---

## 🔍 Troubleshooting

### Common Issues

#### Port Already in Use
```powershell
# Stop all services first
npm run stop

# Check what's using the port
netstat -ano | findstr :3001

# Kill the process
taskkill /F /PID <process-id>
```

#### MetaMask Connection Issues
1. Ensure MetaMask is installed and unlocked
2. Add localhost:8545 as a custom network
3. Import one of the Hardhat test accounts
4. Ensure you have test ETH in your account

#### Contract Deployment Fails
1. Check that Hardhat node is running
2. Verify you have enough ETH in your deployer account
3. Check the deploy.log file for detailed error messages

#### API Server Won't Start
1. Check that all dependencies are installed: `npm run install:all`
2. Verify the .env file exists and has correct values
3. Check the api.log file for error messages

### View Logs

```powershell
# View real-time logs
Get-Content hardhat.log -Wait    # Hardhat node
Get-Content api.log -Wait        # API server
Get-Content frontend.log -Wait   # Frontend server
Get-Content deploy.log -Wait     # Contract deployment
```

### Reset Everything

```powershell
# Complete reset
npm run reset

# Or manual reset
npm run stop
npm run clean
npm run install:all
npm start
```

---

## 🚀 Production Deployment

### Prerequisites for Production
- Real blockchain network (Ethereum, Polygon, etc.)
- Production RPC endpoint
- Secure private key management
- Domain and SSL certificate
- Environment-specific configuration

### Production Checklist
- [ ] Update contract addresses for production network
- [ ] Configure production RPC endpoints
- [ ] Set up secure private key management
- [ ] Configure CORS for production domain
- [ ] Set up monitoring and logging
- [ ] Configure rate limiting for production load
- [ ] Set up SSL/TLS certificates
- [ ] Configure environment variables
- [ ] Test all functionality on production network

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit your changes: `git commit -m 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the log files
3. Check the [Issues](https://github.com/your-username/blockchain-gaming-platform/issues) page
4. Create a new issue with detailed information

---

## 🎯 Roadmap

- [ ] Real-time multiplayer functionality
- [ ] Tournament system
- [ ] Mobile app
- [ ] Additional game modes
- [ ] NFT integration
- [ ] Governance token
- [ ] Cross-chain support

---

**Made with ❤️ for the blockchain gaming community**