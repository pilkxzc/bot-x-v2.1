const winston = require('winston');
const path = require('path');
const fs = require('fs-extra');

// Створення директорії для логів
const logDir = path.join(__dirname, '../../logs');
fs.ensureDirSync(logDir);

// Формат логів
const logFormat = winston.format.combine(
    winston.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// Консольний формат
const consoleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({
        format: 'HH:mm:ss'
    }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
        let msg = `${timestamp} [${level}]: ${message}`;
        if (Object.keys(meta).length > 0) {
            msg += ` ${JSON.stringify(meta)}`;
        }
        return msg;
    })
);

// Створення логгера
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    defaultMeta: { service: 'antidetect-browser' },
    transports: [
        // Консольний вивід
        new winston.transports.Console({
            format: consoleFormat
        }),
        
        // Файл для всіх логів
        new winston.transports.File({
            filename: path.join(logDir, 'combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        
        // Файл для помилок
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        
        // Файл для Twitter ботів
        new winston.transports.File({
            filename: path.join(logDir, 'twitter-bot.log'),
            level: 'info',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        })
    ]
});

// Додаткові методи для логування
logger.profile = (profileId, action) => {
    logger.info(`Profile ${profileId}: ${action}`);
};

logger.bot = (sessionId, action, details = {}) => {
    logger.info(`Bot ${sessionId}: ${action}`, { ...details, type: 'bot' });
};

logger.fingerprint = (profileId, fingerprintType) => {
    logger.info(`Fingerprint applied: ${fingerprintType}`, { profileId, type: 'fingerprint' });
};

logger.proxy = (proxy, action) => {
    logger.info(`Proxy ${proxy}: ${action}`, { type: 'proxy' });
};

// Обробка необроблених помилок
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = logger; 