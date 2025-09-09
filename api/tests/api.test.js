const request = require('supertest');
const app = require('../index');

describe('API Endpoints', () => {
    describe('GET /health', () => {
        it('should return health status', async () => {
            const response = await request(app)
                .get('/health')
                .expect(200);
            
            expect(response.body).toHaveProperty('status', 'healthy');
            expect(response.body).toHaveProperty('timestamp');
        });
    });
    
    describe('GET /api/contracts', () => {
        it('should return contract addresses', async () => {
            const response = await request(app)
                .get('/api/contracts')
                .expect(200);
            
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('contracts');
            expect(response.body.contracts).toHaveProperty('usdt');
            expect(response.body.contracts).toHaveProperty('gameToken');
            expect(response.body.contracts).toHaveProperty('tokenStore');
            expect(response.body.contracts).toHaveProperty('playGame');
        });
    });
    
    describe('POST /api/buy-gt', () => {
        it('should require usdtAmount and userAddress', async () => {
            const response = await request(app)
                .post('/api/buy-gt')
                .send({})
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
            expect(response.body).toHaveProperty('error');
        });
        
        it('should validate usdtAmount is positive', async () => {
            const response = await request(app)
                .post('/api/buy-gt')
                .send({
                    usdtAmount: -100,
                    userAddress: '0x1234567890123456789012345678901234567890'
                })
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should validate userAddress format', async () => {
            const response = await request(app)
                .post('/api/buy-gt')
                .send({
                    usdtAmount: 100,
                    userAddress: 'invalid-address'
                })
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should process valid buy request in development', async () => {
            const response = await request(app)
                .post('/api/buy-gt')
                .send({
                    usdtAmount: 100,
                    userAddress: '0x1234567890123456789012345678901234567890'
                })
                .expect(200);
            
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('transactionHash');
        });
    });
    
    describe('POST /api/create-match', () => {
        it('should require all fields', async () => {
            const response = await request(app)
                .post('/api/create-match')
                .send({})
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should validate player addresses', async () => {
            const response = await request(app)
                .post('/api/create-match')
                .send({
                    player1: 'invalid-address',
                    player2: '0x1234567890123456789012345678901234567890',
                    stake: 100
                })
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should prevent same player addresses', async () => {
            const response = await request(app)
                .post('/api/create-match')
                .send({
                    player1: '0x1234567890123456789012345678901234567890',
                    player2: '0x1234567890123456789012345678901234567890',
                    stake: 100
                })
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should create match with valid data', async () => {
            const response = await request(app)
                .post('/api/create-match')
                .send({
                    player1: '0x1234567890123456789012345678901234567890',
                    player2: '0x0987654321098765432109876543210987654321',
                    stake: 100
                })
                .expect(200);
            
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('matchId');
        });
    });
    
    describe('POST /api/match/result', () => {
        it('should require matchId and winner', async () => {
            const response = await request(app)
                .post('/api/match/result')
                .send({})
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should validate winner address', async () => {
            const response = await request(app)
                .post('/api/match/result')
                .send({
                    matchId: '0x1234567890123456789012345678901234567890',
                    winner: 'invalid-address'
                })
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should process valid result submission', async () => {
            const response = await request(app)
                .post('/api/match/result')
                .send({
                    matchId: '0x1234567890123456789012345678901234567890',
                    winner: '0x1234567890123456789012345678901234567890'
                })
                .expect(200);
            
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('transactionHash');
        });
    });
    
    describe('GET /api/balances/:address', () => {
        it('should validate address format', async () => {
            const response = await request(app)
                .get('/api/balances/invalid-address')
                .expect(400);
            
            expect(response.body).toHaveProperty('success', false);
        });
        
        it('should return balances for valid address', async () => {
            const response = await request(app)
                .get('/api/balances/0x1234567890123456789012345678901234567890')
                .expect(200);
            
            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('balances');
            expect(response.body.balances).toHaveProperty('gameToken');
            expect(response.body.balances).toHaveProperty('usdt');
        });
    });
    
    describe('404 Handler', () => {
        it('should return 404 for non-existent endpoints', async () => {
            const response = await request(app)
                .get('/non-existent-endpoint')
                .expect(404);
            
            expect(response.body).toHaveProperty('success', false);
            expect(response.body).toHaveProperty('error', 'Endpoint not found');
        });
    });
});
