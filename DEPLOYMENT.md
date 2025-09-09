# 🚀 Production Deployment Guide

This guide covers deploying the Blockchain Tic-Tac-Toe application to production environments.

## 📋 Prerequisites

### Infrastructure Requirements
- **Server**: Ubuntu 20.04+ or Windows Server 2019+
- **RAM**: Minimum 4GB, Recommended 8GB+
- **Storage**: Minimum 50GB SSD
- **Network**: Stable internet connection with static IP
- **Domain**: Registered domain name with SSL certificate

### Software Requirements
- **Node.js**: v16.0.0 or higher
- **npm**: v8.0.0 or higher
- **Git**: Latest version
- **PM2**: Process manager for Node.js
- **Nginx**: Web server and reverse proxy
- **SSL Certificate**: Let's Encrypt or commercial certificate

### Blockchain Requirements
- **Network**: Ethereum mainnet, Polygon, or other EVM-compatible network
- **RPC Endpoint**: Infura, Alchemy, or self-hosted node
- **Private Keys**: Secure key management system
- **Gas Fees**: Sufficient ETH/MATIC for transactions

## 🔧 Environment Setup

### 1. Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt install nginx -y

# Install Git
sudo apt install git -y
```

### 2. Application Deployment

```bash
# Clone repository
git clone <your-repository-url>
cd Blockchain-Tic-Tac-Toe

# Install dependencies
npm run install:all

# Set up environment variables
cp env.example .env
nano .env
```

### 3. Environment Configuration

Create production `.env` file:

```env
# Network Configuration
RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
CHAIN_ID=1

# Contract Addresses (Update after deployment)
USDT_CONTRACT_ADDRESS=0x...
GAME_TOKEN_CONTRACT_ADDRESS=0x...
TOKEN_STORE_CONTRACT_ADDRESS=0x...
PLAY_GAME_CONTRACT_ADDRESS=0x...

# API Configuration
API_PORT=3001
API_HOST=0.0.0.0
CORS_ORIGIN=https://yourdomain.com

# Security (Use secure key management)
OPERATOR_PRIVATE_KEY=your_secure_private_key
PLAYER1_PRIVATE_KEY=your_secure_private_key
PLAYER2_PRIVATE_KEY=your_secure_private_key

# Logging
LOG_LEVEL=info
LOG_FILE=/var/log/gaming-api/api.log

# Game Configuration
STAKE_AMOUNT_GT=100
MATCH_TIMEOUT_HOURS=24

# Production Settings
NODE_ENV=production
```

## 🔐 Security Configuration

### 1. Firewall Setup

```bash
# Configure UFW firewall
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### 2. SSL Certificate

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 3. Nginx Configuration

Create `/etc/nginx/sites-available/gaming-platform`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

    # API proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend
    location / {
        root /path/to/Blockchain-Tic-Tac-Toe/web;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/gaming-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🚀 Process Management

### 1. PM2 Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'gaming-api',
      script: './api/index.js',
      cwd: '/path/to/Blockchain-Tic-Tac-Toe',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/var/log/gaming-api/error.log',
      out_file: '/var/log/gaming-api/out.log',
      log_file: '/var/log/gaming-api/combined.log',
      time: true,
      max_memory_restart: '1G',
      node_args: '--max-old-space-size=1024'
    }
  ]
};
```

### 2. Start Services

```bash
# Create log directory
sudo mkdir -p /var/log/gaming-api
sudo chown -R $USER:$USER /var/log/gaming-api

# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u $USER --hp $HOME
```

## 📊 Monitoring & Logging

### 1. Log Management

```bash
# Install logrotate
sudo apt install logrotate -y

# Create logrotate configuration
sudo nano /etc/logrotate.d/gaming-api
```

Add to `/etc/logrotate.d/gaming-api`:

```
/var/log/gaming-api/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 2. Monitoring Setup

```bash
# Install monitoring tools
npm install -g pm2-logrotate
pm2 install pm2-server-monit
```

### 3. Health Checks

Create health check script:

```bash
#!/bin/bash
# health-check.sh

API_URL="https://yourdomain.com/api/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $API_URL)

if [ $RESPONSE -eq 200 ]; then
    echo "API is healthy"
    exit 0
else
    echo "API is unhealthy (HTTP $RESPONSE)"
    exit 1
fi
```

## 🔄 Deployment Process

### 1. Automated Deployment Script

Create `deploy.sh`:

```bash
#!/bin/bash
set -e

echo "🚀 Starting deployment..."

# Pull latest changes
git pull origin main

# Install dependencies
npm run install:all

# Run tests
npm test

# Build contracts
cd contracts
npm run compile
cd ..

# Restart services
pm2 restart gaming-api

# Check health
sleep 10
curl -f https://yourdomain.com/api/health || exit 1

echo "✅ Deployment completed successfully!"
```

### 2. CI/CD Pipeline

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /path/to/Blockchain-Tic-Tac-Toe
          ./deploy.sh
```

## 🛡️ Security Checklist

- [ ] SSL certificate installed and configured
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] Private keys stored securely (not in code)
- [ ] Environment variables properly configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Security headers implemented
- [ ] Log monitoring in place
- [ ] Regular security updates scheduled
- [ ] Backup strategy implemented

## 📈 Performance Optimization

### 1. Database Optimization
- Use connection pooling
- Implement caching (Redis)
- Optimize queries

### 2. API Optimization
- Enable compression
- Implement caching headers
- Use CDN for static assets

### 3. Blockchain Optimization
- Use transaction batching
- Implement gas optimization
- Use event indexing

## 🔍 Troubleshooting

### Common Issues

1. **API not responding**
   ```bash
   pm2 logs gaming-api
   sudo systemctl status nginx
   ```

2. **SSL certificate issues**
   ```bash
   sudo certbot renew --dry-run
   ```

3. **High memory usage**
   ```bash
   pm2 monit
   ```

4. **Database connection issues**
   ```bash
   # Check environment variables
   pm2 env 0
   ```

### Log Locations

- API logs: `/var/log/gaming-api/`
- Nginx logs: `/var/log/nginx/`
- PM2 logs: `~/.pm2/logs/`

## 📞 Support

For production support:
- Check logs first
- Monitor system resources
- Verify network connectivity
- Test API endpoints
- Check blockchain connectivity

---

**Remember**: Always test deployments in a staging environment first!
