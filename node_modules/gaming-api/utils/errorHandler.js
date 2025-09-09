const logger = require('./logger');

class AppError extends Error {
    constructor(message, statusCode, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.timestamp = new Date().toISOString();
        
        Error.captureStackTrace(this, this.constructor);
    }
}

class ValidationError extends AppError {
    constructor(message, field = null) {
        super(message, 400);
        this.field = field;
        this.type = 'validation';
    }
}

class BlockchainError extends AppError {
    constructor(message, transactionHash = null) {
        super(message, 500);
        this.transactionHash = transactionHash;
        this.type = 'blockchain';
    }
}

class ContractError extends AppError {
    constructor(message, contractAddress = null) {
        super(message, 500);
        this.contractAddress = contractAddress;
        this.type = 'contract';
    }
}

// Error handling middleware
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    
    // Log the error
    logger.logError(err, req);
    
    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = 'Resource not found';
        error = new AppError(message, 404);
    }
    
    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = new AppError(message, 400);
    }
    
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error = new ValidationError(message);
    }
    
    // Ethers.js errors
    if (err.code && err.code.startsWith('UNPREDICTABLE_GAS_LIMIT')) {
        const message = 'Transaction would fail. Check your parameters.';
        error = new BlockchainError(message);
    }
    
    if (err.code === 'INSUFFICIENT_FUNDS') {
        const message = 'Insufficient funds for transaction';
        error = new BlockchainError(message);
    }
    
    if (err.code === 'NETWORK_ERROR') {
        const message = 'Network connection error';
        error = new BlockchainError(message);
    }
    
    // Contract call errors
    if (err.reason && err.reason.includes('revert')) {
        const message = `Contract call failed: ${err.reason}`;
        error = new ContractError(message);
    }
    
    // Default to 500 server error
    if (!error.statusCode) {
        error = new AppError('Internal Server Error', 500);
    }
    
    // Send error response
    const response = {
        success: false,
        error: error.message,
        timestamp: error.timestamp
    };
    
    // Add additional error details in development
    if (process.env.NODE_ENV === 'development') {
        response.stack = err.stack;
        response.type = error.type;
        if (error.field) response.field = error.field;
        if (error.transactionHash) response.transactionHash = error.transactionHash;
        if (error.contractAddress) response.contractAddress = error.contractAddress;
    }
    
    res.status(error.statusCode).json(response);
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// 404 handler
const notFound = (req, res, next) => {
    const error = new AppError(`Not found - ${req.originalUrl}`, 404);
    next(error);
};

module.exports = {
    AppError,
    ValidationError,
    BlockchainError,
    ContractError,
    errorHandler,
    asyncHandler,
    notFound
};
