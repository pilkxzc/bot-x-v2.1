const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const ProfileManager = require('./profiles/ProfileManager');
const BrowserManager = require('./core/BrowserManager');
const TwitterBot = require('./twitter/TwitterBot');
const apiRoutes = require('./api/routes');
const logger = require('./utils/logger');

class AntidetectBrowser {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        
        this.port = process.env.PORT || 3000;
        this.profileManager = new ProfileManager();
        this.browserManager = new BrowserManager();
        this.twitterBot = new TwitterBot(this.browserManager, this.profileManager);
        
        this.setupMiddleware();
        this.setupRoutes();
        this.setupSocketHandlers();
    }

    setupMiddleware() {
        this.app.use(helmet());
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use(express.static(path.join(__dirname, 'ui')));
        
        // Логування запитів
        this.app.use((req, res, next) => {
            logger.info(`${req.method} ${req.path}`);
            next();
        });
    }

    setupRoutes() {
        // Додавання менеджерів до req.app.locals для доступу в API
        this.app.locals.profileManager = this.profileManager;
        this.app.locals.browserManager = this.browserManager;
        this.app.locals.twitterBot = this.twitterBot;
        
        // API маршрути
        this.app.use('/api', apiRoutes);
        
        // Веб-інтерфейс
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'ui', 'index.html'));
        });
        
        // Статус сервера
        this.app.get('/api/status', (req, res) => {
            res.json({
                status: 'running',
                uptime: process.uptime(),
                activeProfiles: this.browserManager.getActiveProfiles().length,
                activeSessions: this.twitterBot.getActiveSessions().length
            });
        });
    }

    setupSocketHandlers() {
        this.io.on('connection', (socket) => {
            logger.info(`Client connected: ${socket.id}`);
            
            // Отримання статусу профілів
            socket.on('get-profiles', async () => {
                try {
                    const profiles = await this.profileManager.getAllProfiles();
                    socket.emit('profiles-list', profiles);
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Створення нового профілю
            socket.on('create-profile', async (profileData) => {
                try {
                    const profile = await this.profileManager.createProfile(profileData);
                    socket.emit('profile-created', profile);
                    this.io.emit('profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Запуск Twitter бота
            socket.on('start-twitter-bot', async (config) => {
                try {
                    const sessionId = await this.twitterBot.startSession(config);
                    socket.emit('bot-started', { sessionId });
                    this.io.emit('bot-status-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Зупинка Twitter бота
            socket.on('stop-twitter-bot', async (sessionId) => {
                try {
                    await this.twitterBot.stopSession(sessionId);
                    socket.emit('bot-stopped', { sessionId });
                    this.io.emit('bot-status-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Отримання статусу ботів
            socket.on('get-bot-status', () => {
                const status = this.twitterBot.getActiveSessions();
                socket.emit('bot-status', status);
            });
            
            socket.on('disconnect', () => {
                logger.info(`Client disconnected: ${socket.id}`);
            });
        });
    }

    async start() {
        try {
            // Ініціалізація менеджерів
            await this.profileManager.init();
            await this.browserManager.init();
            
            this.server.listen(this.port, () => {
                logger.info(`🚀 Antidetect Browser server running on port ${this.port}`);
                logger.info(`📊 Web interface: http://localhost:${this.port}`);
                logger.info(`🔌 WebSocket: ws://localhost:${this.port}`);
            });
        } catch (error) {
            logger.error('Failed to start server:', error);
            process.exit(1);
        }
    }

    async stop() {
        try {
            await this.browserManager.closeAll();
            await this.twitterBot.stopAllSessions();
            this.server.close();
            logger.info('Server stopped gracefully');
        } catch (error) {
            logger.error('Error stopping server:', error);
        }
    }
}

// Обробка сигналів завершення
process.on('SIGINT', async () => {
    logger.info('Received SIGINT, shutting down...');
    await app.stop();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    logger.info('Received SIGTERM, shutting down...');
    await app.stop();
    process.exit(0);
});

// Запуск сервера
const app = new AntidetectBrowser();
app.start(); 