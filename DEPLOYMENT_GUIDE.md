# Real-World Deployment Guide

## 1. Blockchain Network Deployment

### Deploy to Ethereum Testnet (Sepolia)
```bash
# Install dependencies
npm install

# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia
```

### Deploy to Polygon/Mumbai
```bash
# Add Polygon network to hardhat.config.js
# Deploy to Mumbai testnet
npx hardhat run scripts/deploy.js --network mumbai
```

### Deploy to BSC Testnet
```bash
# Add BSC network configuration
# Deploy to BSC testnet
npx hardhat run scripts/deploy.js --network bscTestnet
```

## 2. Production Environment Setup

### Environment Variables (.env)
```env
# Production Network
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
CHAIN_ID=11155111

# Real Contract Addresses (after deployment)
USDT_CONTRACT_ADDRESS=0x...
GAME_TOKEN_CONTRACT_ADDRESS=0x...
TOKEN_STORE_CONTRACT_ADDRESS=0x...
PLAY_GAME_CONTRACT_ADDRESS=0x...

# Production API
API_PORT=3001
API_HOST=0.0.0.0
CORS_ORIGIN=https://yourdomain.com

# Security
JWT_SECRET=your-super-secure-jwt-secret
ENCRYPTION_KEY=your-encryption-key

# Database
DATABASE_URL=postgresql://user:pass@host:port/dbname
REDIS_URL=redis://localhost:6379

# Payment Processing
STRIPE_SECRET_KEY=sk_live_...
PAYPAL_CLIENT_ID=your-paypal-client-id

# Monitoring
SENTRY_DSN=your-sentry-dsn
```

## 3. Database Integration

### PostgreSQL Setup
```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Games table
CREATE TABLE games (
    id SERIAL PRIMARY KEY,
    match_id VARCHAR(66) UNIQUE NOT NULL,
    player1_address VARCHAR(42) NOT NULL,
    player2_address VARCHAR(42) NOT NULL,
    stake_amount DECIMAL(18,8) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    winner_address VARCHAR(42),
    created_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP
);

-- Transactions table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_address VARCHAR(42) NOT NULL,
    tx_hash VARCHAR(66) UNIQUE NOT NULL,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(18,8) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 4. User Authentication System

### JWT-based Authentication
```javascript
// auth.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Generate nonce for wallet signature
const generateNonce = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Verify wallet signature
const verifySignature = (address, signature, nonce) => {
    const message = `Sign this message to authenticate: ${nonce}`;
    const recoveredAddress = ethers.utils.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
};

// Generate JWT token
const generateToken = (address) => {
    return jwt.sign(
        { address, type: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};
```

## 5. Payment Processing Integration

### Stripe Integration
```javascript
// payments.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const createPaymentIntent = async (amount, currency = 'usd') => {
    const paymentIntent = await stripe.paymentIntents.create({
        amount: amount * 100, // Convert to cents
        currency: currency,
        metadata: {
            type: 'gt_purchase'
        }
    });
    return paymentIntent;
};
```

### PayPal Integration
```javascript
// paypal.js
const paypal = require('@paypal/checkout-server-sdk');

const createOrder = async (amount) => {
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
        intent: 'CAPTURE',
        purchase_units: [{
            amount: {
                currency_code: 'USD',
                value: amount.toString()
            }
        }]
    });
    
    const order = await paypalClient.execute(request);
    return order.result;
};
```

## 6. Security Enhancements

### Rate Limiting
```javascript
// security.js
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP'
});

const gameLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit each IP to 10 game requests per minute
    message: 'Too many game requests'
});
```

### Input Validation
```javascript
// validation.js
const { body, validationResult } = require('express-validator');

const validateGameMove = [
    body('position').isInt({ min: 0, max: 8 }).withMessage('Invalid position'),
    body('player').isIn(['X', 'O']).withMessage('Invalid player'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];
```

## 7. Production Deployment

### Docker Setup
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "api/index.js"]
```

### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@db:5432/gaming
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: gaming
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl

volumes:
  postgres_data:
```

## 8. Monitoring & Analytics

### Error Tracking
```javascript
// monitoring.js
const Sentry = require('@sentry/node');

Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV
});

// Track game events
const trackGameEvent = (event, data) => {
    Sentry.addBreadcrumb({
        message: event,
        data: data,
        level: 'info'
    });
};
```

### Analytics
```javascript
// analytics.js
const analytics = require('@segment/analytics-node');

const trackUserAction = (userId, action, properties) => {
    analytics.track({
        userId: userId,
        event: action,
        properties: properties
    });
};
```

## 9. Testing Strategy

### Unit Tests
```javascript
// tests/game.test.js
describe('Game Logic', () => {
    test('should detect winning condition', () => {
        const board = ['X', 'X', 'X', '', '', '', '', '', ''];
        expect(checkWinner(board)).toBe('X');
    });
});
```

### Integration Tests
```javascript
// tests/api.test.js
describe('API Endpoints', () => {
    test('should create game match', async () => {
        const response = await request(app)
            .post('/api/create-match')
            .send({
                player1: '0x123...',
                player2: '0x456...',
                stake: 100
            });
        expect(response.status).toBe(200);
    });
});
```

## 10. Scaling Considerations

### Load Balancing
- Use multiple API server instances
- Implement Redis for session storage
- Use CDN for static assets

### Database Optimization
- Add proper indexes
- Implement connection pooling
- Use read replicas for analytics

### Caching Strategy
- Cache game states in Redis
- Cache user balances
- Implement API response caching

## 11. Legal & Compliance

### Terms of Service
- Clear game rules and payout terms
- User responsibility for wallet security
- Dispute resolution process

### Privacy Policy
- Data collection practices
- User data protection
- GDPR compliance

### Regulatory Compliance
- Gaming regulations in target markets
- Anti-money laundering (AML) checks
- Know Your Customer (KYC) requirements
