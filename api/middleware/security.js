const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

// Rate limiting configurations
const createRateLimit = (windowMs, max, message) => {
    return rateLimit({
        windowMs,
        max,
        message: {
            success: false,
            error: message,
            retryAfter: Math.ceil(windowMs / 1000)
        },
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            logger.warn('Rate limit exceeded', {
                ip: req.ip,
                endpoint: req.path,
                userAgent: req.get('User-Agent')
            });
            res.status(429).json({
                success: false,
                error: message,
                retryAfter: Math.ceil(windowMs / 1000)
            });
        }
    });
};

// General API rate limiting
const generalLimiter = createRateLimit(
    15 * 60 * 1000, // 15 minutes
    100, // limit each IP to 100 requests per windowMs
    'Too many requests from this IP, please try again later.'
);

// Strict rate limiting for sensitive operations
const strictLimiter = createRateLimit(
    15 * 60 * 1000, // 15 minutes
    10, // limit each IP to 10 requests per windowMs
    'Too many sensitive requests from this IP, please try again later.'
);

// Buy GT rate limiting
const buyGTLimiter = createRateLimit(
    60 * 1000, // 1 minute
    5, // limit each IP to 5 buy requests per minute
    'Too many GT purchase attempts, please try again later.'
);

// Match creation rate limiting
const matchLimiter = createRateLimit(
    60 * 1000, // 1 minute
    3, // limit each IP to 3 match creations per minute
    'Too many match creation attempts, please try again later.'
);

// Security headers middleware
const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "http://localhost:8545", "https://api.etherscan.io"]
        }
    },
    crossOriginEmbedderPolicy: false
});

// Input validation middleware
const validateInput = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        logger.warn('Input validation failed', {
            errors: errors.array(),
            body: req.body,
            ip: req.ip
        });
        return res.status(400).json({
            success: false,
            error: 'Invalid input data',
            details: errors.array()
        });
    }
    next();
};

// Ethereum address validation
const validateEthereumAddress = (field) => {
    return body(field).custom((value) => {
        if (!value) {
            throw new Error(`${field} is required`);
        }
        if (!/^0x[a-fA-F0-9]{40}$/.test(value)) {
            throw new Error(`${field} must be a valid Ethereum address`);
        }
        return true;
    });
};

// USDT amount validation
const validateUSDTAmount = (field) => {
    return body(field).custom((value) => {
        if (!value) {
            throw new Error(`${field} is required`);
        }
        const amount = parseFloat(value);
        if (isNaN(amount) || amount <= 0) {
            throw new Error(`${field} must be a positive number`);
        }
        if (amount > 10000) {
            throw new Error(`${field} cannot exceed 10,000 USDT`);
        }
        return true;
    });
};

// Stake amount validation
const validateStakeAmount = (field) => {
    return body(field).custom((value) => {
        if (!value) {
            throw new Error(`${field} is required`);
        }
        const amount = parseFloat(value);
        if (isNaN(amount) || amount <= 0) {
            throw new Error(`${field} must be a positive number`);
        }
        if (amount > 1000) {
            throw new Error(`${field} cannot exceed 1,000 GT`);
        }
        return true;
    });
};

// Request logging middleware
const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        logger.logRequest(req, res, duration);
    });
    
    next();
};

// IP whitelist middleware (for development)
const ipWhitelist = (req, res, next) => {
    if (process.env.NODE_ENV === 'development') {
        const allowedIPs = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
        const clientIP = req.ip || req.connection.remoteAddress;
        
        if (!allowedIPs.includes(clientIP)) {
            logger.warn('Blocked request from non-whitelisted IP', {
                ip: clientIP,
                endpoint: req.path
            });
            return res.status(403).json({
                success: false,
                error: 'Access denied from this IP address'
            });
        }
    }
    next();
};

// CORS configuration
const corsOptions = {
    origin: function (origin, callback) {
        const allowedOrigins = [
            'http://localhost:5000',
            'http://127.0.0.1:5000',
            process.env.CORS_ORIGIN
        ].filter(Boolean);
        
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            logger.warn('CORS blocked request', { origin });
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200
};

// Request size limiting
const requestSizeLimit = (req, res, next) => {
    const contentLength = parseInt(req.get('content-length') || '0');
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (contentLength > maxSize) {
        logger.warn('Request too large', {
            contentLength,
            maxSize,
            ip: req.ip
        });
        return res.status(413).json({
            success: false,
            error: 'Request entity too large'
        });
    }
    
    next();
};

module.exports = {
    generalLimiter,
    strictLimiter,
    buyGTLimiter,
    matchLimiter,
    securityHeaders,
    validateInput,
    validateEthereumAddress,
    validateUSDTAmount,
    validateStakeAmount,
    requestLogger,
    ipWhitelist,
    corsOptions,
    requestSizeLimit
};
