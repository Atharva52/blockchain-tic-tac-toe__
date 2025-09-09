const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
// Load environment variables if .env file exists
try {
    require('dotenv').config();
} catch (error) {
    console.log('No .env file found, using default values');
}

const app = express();
const port = process.env.API_PORT || 3001;
const host = process.env.API_HOST || 'localhost';

// Security middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5000',
    credentials: true
}));

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path} - ${req.ip}`);
    next();
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        success: false, 
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// Set default values if environment variables are not set
process.env.RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:8545';
process.env.USDT_CONTRACT_ADDRESS = process.env.USDT_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';
process.env.GAME_TOKEN_CONTRACT_ADDRESS = process.env.GAME_TOKEN_CONTRACT_ADDRESS || '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
process.env.TOKEN_STORE_CONTRACT_ADDRESS = process.env.TOKEN_STORE_CONTRACT_ADDRESS || '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0';
process.env.PLAY_GAME_CONTRACT_ADDRESS = process.env.PLAY_GAME_CONTRACT_ADDRESS || '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9';

// Configuration validation
const validateConfig = () => {
    console.log('Using configuration:');
    console.log('RPC_URL:', process.env.RPC_URL);
    console.log('USDT_CONTRACT_ADDRESS:', process.env.USDT_CONTRACT_ADDRESS);
    console.log('GAME_TOKEN_CONTRACT_ADDRESS:', process.env.GAME_TOKEN_CONTRACT_ADDRESS);
    console.log('TOKEN_STORE_CONTRACT_ADDRESS:', process.env.TOKEN_STORE_CONTRACT_ADDRESS);
    console.log('PLAY_GAME_CONTRACT_ADDRESS:', process.env.PLAY_GAME_CONTRACT_ADDRESS);
    return true;
};

// Initialize provider and contracts
let provider, contracts, wallets;

const initializeContracts = async () => {
    try {
        validateConfig();
        
        // Initialize provider
        provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
        
        // Verify network connection
        const network = await provider.getNetwork();
        console.log(`Connected to network: ${network.name} (Chain ID: ${network.chainId})`);
        
        // Load contract ABIs (with fallback for missing files)
        const contractABIs = {
            usdt: [
                {"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"approve","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},
                {"inputs":[{"internalType":"address","name":"account","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"}
            ],
            gameToken: [
                {"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"approve","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},
                {"inputs":[{"internalType":"address","name":"owner","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"}
            ],
            tokenStore: [
                {"inputs":[{"internalType":"uint256","name":"usdtAmount","type":"uint256"}],"name":"buy","outputs":[],"stateMutability":"nonpayable","type":"function"}
            ],
            playGame: [
                {"inputs":[{"internalType":"bytes32","name":"matchId","type":"bytes32"}],"name":"stake","outputs":[],"stateMutability":"nonpayable","type":"function"},
                {"inputs":[{"internalType":"bytes32","name":"","type":"bytes32"}],"name":"matches","outputs":[{"internalType":"address","name":"player1","type":"address"},{"internalType":"address","name":"player2","type":"address"},{"internalType":"uint256","name":"stake","type":"uint256"},{"internalType":"uint8","name":"status","type":"uint8"},{"internalType":"uint256","name":"startTime","type":"uint256"},{"internalType":"bool","name":"player1Staked","type":"bool"},{"internalType":"bool","name":"player2Staked","type":"bool"}],"stateMutability":"view","type":"function"},
                {"inputs":[{"internalType":"bytes32","name":"matchId","type":"bytes32"},{"internalType":"address","name":"winner","type":"address"}],"name":"commitResult","outputs":[],"stateMutability":"nonpayable","type":"function"}
            ]
        };
        
        // Initialize contracts
        contracts = {
            usdt: new ethers.Contract(process.env.USDT_CONTRACT_ADDRESS, contractABIs.usdt, provider),
            gameToken: new ethers.Contract(process.env.GAME_TOKEN_CONTRACT_ADDRESS, contractABIs.gameToken, provider),
            tokenStore: new ethers.Contract(process.env.TOKEN_STORE_CONTRACT_ADDRESS, contractABIs.tokenStore, provider),
            playGame: new ethers.Contract(process.env.PLAY_GAME_CONTRACT_ADDRESS, contractABIs.playGame, provider)
        };
        
        // Initialize wallets for automated operations (development only)
        if (process.env.NODE_ENV === 'development' && process.env.OPERATOR_PRIVATE_KEY) {
            const operatorWallet = new ethers.Wallet(process.env.OPERATOR_PRIVATE_KEY, provider);
            contracts.playGame = contracts.playGame.connect(operatorWallet);
            contracts.tokenStore = contracts.tokenStore.connect(operatorWallet);
        }
        
        console.log('Contracts initialized successfully');
        return true;
    } catch (error) {
        console.error('Failed to initialize contracts:', error);
        return false;
    }
};

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        network: provider ? 'connected' : 'disconnected'
    });
});

// Get contract addresses endpoint
app.get('/api/contracts', (req, res) => {
    try {
        res.json({
            success: true,
            contracts: {
                usdt: process.env.USDT_CONTRACT_ADDRESS,
                gameToken: process.env.GAME_TOKEN_CONTRACT_ADDRESS,
                tokenStore: process.env.TOKEN_STORE_CONTRACT_ADDRESS,
                playGame: process.env.PLAY_GAME_CONTRACT_ADDRESS
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Buy GT tokens endpoint
app.post('/api/buy-gt', async (req, res) => {
    try {
        const { usdtAmount, userAddress } = req.body;
        
        // Input validation
        if (!usdtAmount || !userAddress) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: usdtAmount, userAddress' 
            });
        }
        
        if (isNaN(usdtAmount) || parseFloat(usdtAmount) <= 0) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid USDT amount' 
            });
        }
        
        if (!ethers.utils.isAddress(userAddress)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid user address' 
            });
        }
        
        // For development: simulate the purchase
        if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
            console.log(`Simulating GT purchase: ${usdtAmount} USDT for ${userAddress}`);
            
            // In a real implementation, you would:
            // 1. Check user's USDT balance
            // 2. Check user's USDT allowance for TokenStore
            // 3. Execute the purchase transaction
            // 4. Return transaction hash
            
            const simulatedTxHash = '0x' + Math.random().toString(16).slice(2).padEnd(64, '0');
            
            return res.json({ 
                success: true, 
                message: 'GT purchase successful!',
                transactionHash: simulatedTxHash,
                amount: usdtAmount
            });
        }
        
        // Production implementation would go here
        res.status(501).json({ 
            success: false, 
            error: 'Production implementation not yet available' 
        });
        
    } catch (error) {
        console.error('Buy GT error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to process GT purchase' 
        });
    }
});

// Create match endpoint
app.post('/api/create-match', async (req, res) => {
    try {
        const { player1, player2, stake } = req.body;
        
        // Input validation
        if (!player1 || !player2 || !stake) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: player1, player2, stake' 
            });
        }
        
        if (!ethers.utils.isAddress(player1) || !ethers.utils.isAddress(player2)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid player addresses' 
            });
        }
        
        if (player1 === player2) {
            return res.status(400).json({ 
                success: false, 
                error: 'Players must be different' 
            });
        }
        
        if (isNaN(stake) || parseFloat(stake) <= 0) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid stake amount' 
            });
        }
        
        // Generate unique match ID
        const matchId = ethers.utils.keccak256(
            ethers.utils.defaultAbiCoder.encode(
                ['address', 'address', 'uint256', 'uint256'],
                [player1, player2, stake, Date.now()]
            )
        );
        
        // For development: simulate match creation
        if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
            console.log(`Creating match: ${matchId} between ${player1} and ${player2} with stake ${stake}`);
            
            return res.json({ 
                success: true, 
                matchId: matchId,
                player1: player1,
                player2: player2,
                stake: stake,
                status: 'created'
            });
        }
        
        // Production implementation would call the smart contract
        res.status(501).json({ 
            success: false, 
            error: 'Production implementation not yet available' 
        });
        
    } catch (error) {
        console.error('Create match error:', error);
        res.status(500).json({
            success: false, 
            error: 'Failed to create match' 
        });
    }
});

// Submit match result endpoint
app.post('/api/match/result', async (req, res) => {
    try {
        const { matchId, winner } = req.body;
        
        // Input validation
        if (!matchId || !winner) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: matchId, winner' 
            });
        }
        
        if (!ethers.utils.isAddress(winner)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid winner address' 
            });
        }
        
        // For development: simulate result submission
        if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
            console.log(`Submitting match result: ${matchId} - Winner: ${winner}`);
            
            const simulatedTxHash = '0x' + Math.random().toString(16).slice(2).padEnd(64, '0');
            
            return res.json({ 
                success: true, 
                message: 'Match result submitted successfully',
                transactionHash: simulatedTxHash,
                matchId: matchId,
                winner: winner
            });
        }
        
        // Production implementation would call the smart contract
        res.status(501).json({ 
            success: false, 
            error: 'Production implementation not yet available' 
        });
        
    } catch (error) {
        console.error('Match result error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to submit match result' 
        });
    }
});

// Get user balances endpoint
app.get('/api/balances/:address', async (req, res) => {
    try {
        const { address } = req.params;
        
        if (!ethers.utils.isAddress(address)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid address' 
            });
        }
        
        if (!contracts) {
            return res.status(503).json({ 
                success: false, 
                error: 'Contracts not initialized' 
            });
        }
        
        // Get balances
        const [gtBalance, usdtBalance] = await Promise.all([
            contracts.gameToken.balanceOf(address),
            contracts.usdt.balanceOf(address)
        ]);
        
        res.json({
            success: true,
            balances: {
                gameToken: ethers.utils.formatEther(gtBalance),
                usdt: ethers.utils.formatUnits(usdtBalance, 6) // USDT has 6 decimals
            }
        });
        
    } catch (error) {
        console.error('Get balances error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to get balances' 
        });
    }
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ 
        success: false, 
        error: 'Endpoint not found' 
    });
});

// Start server
const startServer = async () => {
    try {
        // Initialize contracts
        const contractsReady = await initializeContracts();
        if (!contractsReady) {
            console.error('Failed to initialize contracts. Server will start with limited functionality.');
        }
        
        // Start listening
        app.listen(port, host, () => {
            console.log(`🚀 API Server running on http://${host}:${port}`);
            console.log(`📊 Health check: http://${host}:${port}/health`);
            console.log(`📋 Contract addresses: http://${host}:${port}/api/contracts`);
        });
        
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down API server...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down API server...');
    process.exit(0);
});

// Start the server
startServer();