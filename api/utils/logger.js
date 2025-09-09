const fs = require('fs');
const path = require('path');

class Logger {
    constructor(options = {}) {
        this.logLevel = options.logLevel || process.env.LOG_LEVEL || 'info';
        this.logFile = options.logFile || process.env.LOG_FILE || 'api.log';
        this.logDir = options.logDir || path.dirname(this.logFile);
        
        // Ensure log directory exists
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
        
        this.levels = {
            error: 0,
            warn: 1,
            info: 2,
            debug: 3
        };
    }
    
    shouldLog(level) {
        return this.levels[level] <= this.levels[this.logLevel];
    }
    
    formatMessage(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
    }
    
    writeToFile(message) {
        try {
            fs.appendFileSync(this.logFile, message + '\n');
        } catch (error) {
            console.error('Failed to write to log file:', error);
        }
    }
    
    log(level, message, meta = {}) {
        if (!this.shouldLog(level)) return;
        
        const formattedMessage = this.formatMessage(level, message, meta);
        
        // Console output with colors
        const colors = {
            error: '\x1b[31m', // Red
            warn: '\x1b[33m',  // Yellow
            info: '\x1b[36m',  // Cyan
            debug: '\x1b[90m'  // Gray
        };
        const reset = '\x1b[0m';
        
        console.log(`${colors[level]}${formattedMessage}${reset}`);
        
        // File output
        this.writeToFile(formattedMessage);
    }
    
    error(message, meta = {}) {
        this.log('error', message, meta);
    }
    
    warn(message, meta = {}) {
        this.log('warn', message, meta);
    }
    
    info(message, meta = {}) {
        this.log('info', message, meta);
    }
    
    debug(message, meta = {}) {
        this.log('debug', message, meta);
    }
    
    // Request logging
    logRequest(req, res, responseTime) {
        const meta = {
            method: req.method,
            url: req.url,
            status: res.statusCode,
            responseTime: `${responseTime}ms`,
            ip: req.ip,
            userAgent: req.get('User-Agent')
        };
        
        if (res.statusCode >= 400) {
            this.error(`${req.method} ${req.url} - ${res.statusCode}`, meta);
        } else {
            this.info(`${req.method} ${req.url} - ${res.statusCode}`, meta);
        }
    }
    
    // Error logging with stack trace
    logError(error, req = null) {
        const meta = {
            message: error.message,
            stack: error.stack,
            name: error.name
        };
        
        if (req) {
            meta.request = {
                method: req.method,
                url: req.url,
                headers: req.headers,
                body: req.body
            };
        }
        
        this.error('Unhandled error occurred', meta);
    }
}

// Create singleton instance
const logger = new Logger();

module.exports = logger;
