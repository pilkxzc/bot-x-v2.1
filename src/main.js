const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs-extra');
require('dotenv').config();

// Import managers
const ProfileManager = require('./profiles/ProfileManager');
const QuantumProfileManager = require('./profiles/QuantumProfileManager');
const BrowserManager = require('./browser-manager');
const TwitterBot = require('./twitter/TwitterBot');
const ProxyManager = require('./proxy-manager');
const logger = require('./utils/logger');

// Import routes
const apiRoutes = require('./api/routes');
const quantumRoutes = require('./api/quantum-routes');

class UnifiedAntidetectBrowser {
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
        
        // Initialize managers
        this.profileManager = new ProfileManager();
        this.quantumProfileManager = new QuantumProfileManager();
        this.browserManager = new BrowserManager();
        this.proxyManager = new ProxyManager();
        this.twitterBot = new TwitterBot(this.browserManager, this.profileManager);
        
        this.setupMiddleware();
        this.setupRoutes();
        this.setupSocketHandlers();
    }

    setupMiddleware() {
        // Enable helmet with proper CSP configuration
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https:", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
                    scriptSrc: ["'self'", "'unsafe-eval'", "'unsafe-inline'", "https:", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
                    imgSrc: ["'self'", "data:", "https:", "blob:", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
                    connectSrc: ["'self'", "ws:", "wss:", "https:"],
                    fontSrc: ["'self'", "https:", "data:", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
                    objectSrc: ["'none'"],
                    mediaSrc: ["'self'", "https:"],
                    frameSrc: ["'none'"],
                    workerSrc: ["'self'", "blob:"],
                    childSrc: ["'self'"]
                }
            }
        }));
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true }));
        
        // Request logging
        this.app.use((req, res, next) => {
            logger.info(`${req.method} ${req.path}`);
            next();
        });
    }

    setupRoutes() {
        // Add managers to req.app.locals for API access
        this.app.locals.profileManager = this.profileManager;
        this.app.locals.quantumProfileManager = this.quantumProfileManager;
        this.app.locals.browserManager = this.browserManager;
        this.app.locals.proxyManager = this.proxyManager;
        this.app.locals.twitterBot = this.twitterBot;
        
        // API routes (must be before static files)
        this.app.use('/api', apiRoutes);
        
        // Quantum routes
        this.app.use('/api/quantum', quantumRoutes);
        
        // Static files for UI
        this.app.use(express.static(path.join(__dirname, 'ui')));
        
        // Additional static file serving for debugging
        this.app.use('/js', express.static(path.join(__dirname, 'ui', 'js')));
        
        // Web interface (catch-all route)
        this.app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, 'ui', 'index.html'));
        });
    }

    setupSocketHandlers() {
        this.io.on('connection', (socket) => {
            logger.info(`Client connected: ${socket.id}`);
            
            // Get profiles status
            socket.on('get-profiles', async () => {
                try {
                    const profiles = await this.profileManager.getAllProfiles();
                    socket.emit('profiles-list', profiles);
                } catch (error) {
                    console.error('Error getting profiles:', error);
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Create new profile
            socket.on('create-profile', async (profileData) => {
                try {
                    const profile = await this.profileManager.createProfile(profileData);
                    socket.emit('profile-created', profile);
                    this.io.emit('profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Get quantum profiles
            socket.on('get-quantum-profiles', async () => {
                try {
                    const profiles = await this.quantumProfileManager.getAllQuantumProfiles();
                    socket.emit('quantum-profiles-list', profiles);
                } catch (error) {
                    console.error('Error getting quantum profiles:', error);
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Create quantum profile
            socket.on('create-quantum-profile', async (profileData) => {
                try {
                    const profile = await this.quantumProfileManager.createQuantumProfile(profileData);
                    socket.emit('quantum-profile-created', profile);
                    this.io.emit('quantum-profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Get browsers
            socket.on('get-browsers', () => {
                const browsers = this.browserManager.getAllBrowsers();
                socket.emit('browsers-list', browsers);
            });
            
            // Get proxies
            socket.on('get-proxies', () => {
                const proxies = this.proxyManager.getAllProxies();
                socket.emit('proxies-list', proxies);
            });
            
            // Get bot status
            socket.on('get-bot-status', () => {
                const status = this.twitterBot.getActiveSessions();
                socket.emit('bot-status', status);
            });
            
            // Get stats
            socket.on('get-stats', async () => {
                try {
                    const [profiles, quantumProfiles] = await Promise.all([
                        this.profileManager.getAllProfiles(),
                        this.quantumProfileManager.getAllQuantumProfiles()
                    ]);
                    
                    const stats = {
                        profiles: profiles.length,
                        quantumProfiles: quantumProfiles.length,
                        browsers: this.browserManager.getAllBrowsers().length,
                        proxies: this.proxyManager.getAllProxies().length,
                        sessions: this.twitterBot.getActiveSessions().length
                    };
                    socket.emit('stats-updated', stats);
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Get logs
            socket.on('get-logs', () => {
                const logs = this.browserManager.getLogs();
                socket.emit('logs-updated', logs);
            });
            
            // Start Twitter bot
            socket.on('start-twitter-bot', async (config) => {
                try {
                    const sessionId = await this.twitterBot.startSession(config);
                    socket.emit('bot-started', { sessionId });
                    this.io.emit('bot-status-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Stop Twitter bot
            socket.on('stop-twitter-bot', async (sessionId) => {
                try {
                    await this.twitterBot.stopSession(sessionId);
                    socket.emit('bot-stopped', { sessionId });
                    this.io.emit('bot-status-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Create browser
            socket.on('create-browser', async (browserData) => {
                try {
                    const browser = await this.browserManager.createBrowser(browserData.profileId, browserData);
                    socket.emit('browser-created', browser);
                    this.io.emit('browsers-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Close browser
            socket.on('close-browser', async (browserId) => {
                try {
                    await this.browserManager.closeBrowser(browserId);
                    socket.emit('browser-closed', { browserId });
                    this.io.emit('browsers-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Add proxy
            socket.on('add-proxy', async (proxyData) => {
                try {
                    const proxy = await this.proxyManager.addProxy(proxyData);
                    socket.emit('proxy-added', proxy);
                    this.io.emit('proxies-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Delete proxy
            socket.on('delete-proxy', async (proxyId) => {
                try {
                    await this.proxyManager.deleteProxy(proxyId);
                    socket.emit('proxy-deleted', { proxyId });
                    this.io.emit('proxies-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Bulk operations
            socket.on('bulk-create-profiles', async (profilesData) => {
                try {
                    const results = [];
                    for (const profileData of profilesData) {
                        try {
                            const profile = await this.profileManager.createProfile(profileData);
                            results.push({ success: true, profile });
                        } catch (error) {
                            results.push({ success: false, error: error.message, data: profileData });
                        }
                    }
                    socket.emit('bulk-profiles-created', results);
                    this.io.emit('profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Quantum profile operations
            socket.on('activate-quantum-profile', async (quantumId) => {
                try {
                    const profile = await this.quantumProfileManager.activateQuantumProfile(quantumId);
                    socket.emit('quantum-profile-activated', profile);
                    this.io.emit('quantum-profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            socket.on('deactivate-quantum-profile', async (quantumId) => {
                try {
                    await this.quantumProfileManager.deactivateQuantumProfile(quantumId);
                    socket.emit('quantum-profile-deactivated', { quantumId });
                    this.io.emit('quantum-profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            socket.on('delete-quantum-profile', async (quantumId) => {
                try {
                    await this.quantumProfileManager.deleteQuantumProfile(quantumId);
                    socket.emit('quantum-profile-deleted', { quantumId });
                    this.io.emit('quantum-profiles-updated');
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            socket.on('disconnect', () => {
                logger.info(`Client disconnected: ${socket.id}`);
            });
        });
    }

    async start() {
        try {
            // Initialize managers
            await this.profileManager.init();
            await this.quantumProfileManager.init();
            await this.browserManager.init();
            await this.proxyManager.init();
            
            this.server.listen(this.port, () => {
                logger.info(`🚀 Unified Antidetect Browser server running on port ${this.port}`);
                logger.info(`📊 Web interface: http://localhost:${this.port}`);
                logger.info(`🔌 WebSocket: ws://localhost:${this.port}`);
                logger.info(`📡 API: http://localhost:${this.port}/api`);
                logger.info(`⚛️  Quantum API: http://localhost:${this.port}/api/quantum`);
            });
        } catch (error) {
            logger.error('Failed to start server:', error);
            process.exit(1);
        }
    }

    async stop() {
        try {
            await this.quantumProfileManager.close();
            await this.browserManager.closeAll();
            await this.twitterBot.stopAllSessions();
            await this.proxyManager.close();
            this.server.close();
            logger.info('Server stopped gracefully');
        } catch (error) {
            logger.error('Error stopping server:', error);
        }
    }
}

// Handle shutdown signals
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

// Start server
const app = new UnifiedAntidetectBrowser();
app.start(); 