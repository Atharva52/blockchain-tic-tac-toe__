const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", ethers.utils.formatEther(await deployer.getBalance()));

  try {
    // Deploy MockUSDT for testing
    const MockUSDT = await ethers.getContractFactory("MockUSDT");
    console.log("Deploying MockUSDT...");
    const mockUSDT = await MockUSDT.deploy();
    await mockUSDT.deployed();
    console.log("MockUSDT deployed to:", mockUSDT.address);

    // Deploy GameToken
    const GameToken = await ethers.getContractFactory("GameToken");
    console.log("Deploying GameToken...");
    const gameToken = await GameToken.deploy();
    await gameToken.deployed();
    console.log("GameToken deployed to:", gameToken.address);

    // Deploy TokenStore with conversion rate of 1:1 (1e18 means 1 USDT -> 1 GT)
    const gtPerUsdt = ethers.utils.parseEther("1");
    const TokenStore = await ethers.getContractFactory("TokenStore");
    console.log("Deploying TokenStore...");
    const tokenStore = await TokenStore.deploy(mockUSDT.address, gameToken.address, gtPerUsdt);
    await tokenStore.deployed();
    console.log("TokenStore deployed to:", tokenStore.address);

    // Set TokenStore in GameToken
    console.log("Setting TokenStore in GameToken...");
    await gameToken.setTokenStore(tokenStore.address);
    console.log("TokenStore set in GameToken");

    // Deploy PlayGame
    const PlayGame = await ethers.getContractFactory("PlayGame");
    console.log("Deploying PlayGame...");
    const playGame = await PlayGame.deploy(gameToken.address);
    await playGame.deployed();
    console.log("PlayGame deployed to:", playGame.address);

    // For testing: Approve TokenStore to spend USDT
    console.log("Approving TokenStore to spend USDT...");
    const approvalAmount = ethers.utils.parseUnits("1000", 6); // 1000 USDT
    await mockUSDT.approve(tokenStore.address, approvalAmount);
    console.log("Approved TokenStore to spend USDT");

    console.log("Deployment complete!");
    
    // Contract addresses for easy reference
    const contractAddresses = {
      usdt: mockUSDT.address,
      gameToken: gameToken.address,
      tokenStore: tokenStore.address,
      playGame: playGame.address,
      deployer: deployer.address,
      network: (await ethers.provider.getNetwork()).name,
      chainId: (await ethers.provider.getNetwork()).chainId,
      timestamp: new Date().toISOString()
    };
    
    // Save contract addresses to JSON file
    const addressesPath = path.join(__dirname, '../../web/deployed-contracts.json');
    fs.writeFileSync(addressesPath, JSON.stringify(contractAddresses, null, 2));
    console.log("Contract addresses saved to:", addressesPath);
    
    // Save contract addresses to JS file for frontend
    const jsContent = `window.CONTRACT_ADDRESSES = ${JSON.stringify(contractAddresses, null, 2)};`;
    const jsPath = path.join(__dirname, '../../web/deployed-contracts.js');
    fs.writeFileSync(jsPath, jsContent);
    console.log("Contract addresses saved to:", jsPath);
    
    // Create environment file template
    const envContent = `# Contract Addresses - Generated on ${new Date().toISOString()}
USDT_CONTRACT_ADDRESS=${mockUSDT.address}
GAME_TOKEN_CONTRACT_ADDRESS=${gameToken.address}
TOKEN_STORE_CONTRACT_ADDRESS=${tokenStore.address}
PLAY_GAME_CONTRACT_ADDRESS=${playGame.address}

# Network Configuration
RPC_URL=http://127.0.0.1:8545
CHAIN_ID=${(await ethers.provider.getNetwork()).chainId}

# API Configuration
API_PORT=3001
API_HOST=localhost
CORS_ORIGIN=http://localhost:5000

# Security (NEVER commit real private keys to version control)
# These are for development only - use environment variables in production
OPERATOR_PRIVATE_KEY=
PLAYER1_PRIVATE_KEY=
PLAYER2_PRIVATE_KEY=

# Logging
LOG_LEVEL=info
LOG_FILE=api.log

# Game Configuration
STAKE_AMOUNT_GT=100
MATCH_TIMEOUT_HOURS=24
`;
    
    const envPath = path.join(__dirname, '../../.env');
    fs.writeFileSync(envPath, envContent);
    console.log("Environment file created at:", envPath);
    
    // Copy to API directory
    const apiEnvPath = path.join(__dirname, '../../api/.env');
    fs.writeFileSync(apiEnvPath, envContent);
    console.log("Environment file copied to API directory:", apiEnvPath);
    
    console.log("\n🎉 Deployment Summary:");
    console.log("====================");
    console.log(`Network: ${contractAddresses.network} (Chain ID: ${contractAddresses.chainId})`);
    console.log(`Deployer: ${contractAddresses.deployer}`);
    console.log(`MockUSDT: ${contractAddresses.usdt}`);
    console.log(`GameToken: ${contractAddresses.gameToken}`);
    console.log(`TokenStore: ${contractAddresses.tokenStore}`);
    console.log(`PlayGame: ${contractAddresses.playGame}`);
    console.log("\n📁 Files created:");
    console.log(`- ${addressesPath}`);
    console.log(`- ${jsPath}`);
    console.log(`- ${envPath}`);
    console.log(`- ${apiEnvPath}`);
    
    return contractAddresses;
  } catch (error) {
    console.error("Deployment failed:", error);
    process.exit(1);
  }
}

main()
  .then((addresses) => {
    console.log("\n✅ Deployment completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });