const express = require('express');
const path = require('path');
const fs = require('fs');
const http = require('http');
const socketIo = require('socket.io');
const BrowserManager = require('./browser-manager');
const ProxyManager = require('./proxy-manager');
const SimpleProfileManager = require('./profiles/SimpleProfileManager');
require('dotenv').config();

// Ініціалізація менеджерів
const browserManager = new BrowserManager();
const proxyManager = new ProxyManager();
const profileManager = new SimpleProfileManager();

// Створення Express додатку
const app = express();
const server = http.createServer(app);
const io = socketIo(server);
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'ui')));

// WebSocket підключення
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Обробка подій від клієнта
    socket.on('get-profiles', () => {
        const profiles = profileManager.getAllProfiles();
        socket.emit('profiles-list', profiles);
    });
    
    socket.on('get-browsers', () => {
        const browsers = browserManager.getAllBrowsers();
        socket.emit('browsers-list', browsers);
    });
    
    socket.on('get-proxies', () => {
        const proxies = proxyManager.getAllProxies();
        socket.emit('proxies-list', proxies);
    });
    
    socket.on('get-bot-status', () => {
        const status = browserManager.getBotStatus();
        socket.emit('bot-status', status);
    });
    
    socket.on('get-stats', () => {
        const stats = {
            profiles: profileManager.getAllProfiles().length,
            browsers: browserManager.getAllBrowsers().length,
            proxies: proxyManager.getAllProxies().length,
            sessions: browserManager.getBotStatus().length
        };
        socket.emit('stats-updated', stats);
    });
    
    socket.on('get-logs', () => {
        const logs = browserManager.getLogs();
        socket.emit('logs-updated', logs);
    });
    
    // Створення профілю
    socket.on('create-profile', async (profileData) => {
        try {
            const profile = await profileManager.createProfile(profileData);
            socket.emit('profile-created', profile);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Масове створення профілів
    socket.on('create-multiple-profiles', async (profilesData) => {
        try {
            const result = await profileManager.createMultipleProfiles(profilesData);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Створення профілів з шаблону
    socket.on('create-profiles-from-template', async (data) => {
        try {
            const result = await profileManager.createProfilesFromTemplate(data.template, data.count, data.prefix);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Створення профілів з User-Agent
    socket.on('create-profiles-with-useragents', async (data) => {
        try {
            const result = await profileManager.createProfilesWithUserAgents(data.userAgents, data.prefix, data.baseConfig);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Створення профілів країн
    socket.on('create-country-profiles', async (data) => {
        try {
            const result = await profileManager.createCountryProfiles(data.countries, data.prefix);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Створення профілів з розмірами екрану
    socket.on('create-viewport-profiles', async (data) => {
        try {
            const result = await profileManager.createViewportProfiles(data.viewports, data.prefix, data.baseConfig);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Створення профілів з тексту
    socket.on('create-profiles-from-text', async (data) => {
        try {
            const result = await profileManager.createProfilesFromText(data.profileText, data.format);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Створення профілів з файлу
    socket.on('create-profiles-from-file', async (data) => {
        try {
            const result = await profileManager.createProfilesFromFile(data.filePath, data.format);
            socket.emit('profiles-bulk-created', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Експорт профілів
    socket.on('export-profiles', async (data) => {
        try {
            const result = await profileManager.exportProfiles(data.filePath, data.format);
            socket.emit('profiles-exported', { success: true, filePath: data.filePath });
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Масове видалення профілів
    socket.on('delete-multiple-profiles', async (profileIds) => {
        try {
            const result = await profileManager.deleteMultipleProfiles(profileIds);
            socket.emit('profiles-bulk-deleted', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Клонування профілю
    socket.on('clone-profile', async (data) => {
        try {
            const result = await profileManager.cloneProfile(data.profileId, data.newName);
            socket.emit('profile-cloned', result);
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Видалення профілю
    socket.on('delete-profile', async (profileId) => {
        try {
            await profileManager.deleteProfile(profileId);
            socket.emit('profile-deleted', { id: profileId });
            io.emit('profiles-list', profileManager.getAllProfiles());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Створення браузера
    socket.on('create-browser', async (browserData) => {
        try {
            const profile = profileManager.getProfile(browserData.profileId);
            if (!profile) {
                throw new Error('Profile not found');
            }
            
            let proxy = null;
            if (browserData.proxyId) {
                proxy = proxyManager.getProxy(browserData.proxyId);
            }
            
            const browser = await browserManager.createBrowser(profile, {
                proxy,
                userAgent: browserData.userAgent,
                viewport: browserData.viewport,
                settings: browserData.settings
            });
            
            socket.emit('browser-created', browser);
            io.emit('browsers-list', browserManager.getAllBrowsers());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Закриття браузера
    socket.on('close-browser', async (browserId) => {
        try {
            await browserManager.closeBrowser(browserId);
            socket.emit('browser-closed', { id: browserId });
            io.emit('browsers-list', browserManager.getAllBrowsers());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Додавання проксі
    socket.on('add-proxy', async (proxyData) => {
        try {
            const proxy = await proxyManager.addProxy(proxyData);
            socket.emit('proxy-added', proxy);
            io.emit('proxies-list', proxyManager.getAllProxies());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Масове додавання проксі з тексту
    socket.on('add-proxies-from-text', async (data) => {
        try {
            const result = await proxyManager.addProxiesFromText(data.proxyText, data.defaultType);
            socket.emit('proxies-bulk-added', result);
            io.emit('proxies-list', proxyManager.getAllProxies());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Масове додавання проксі з файлу
    socket.on('add-proxies-from-file', async (data) => {
        try {
            const result = await proxyManager.addProxiesFromFile(data.filePath, data.defaultType);
            socket.emit('proxies-bulk-added', result);
            io.emit('proxies-list', proxyManager.getAllProxies());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Експорт проксі
    socket.on('export-proxies', async (data) => {
        try {
            const result = await proxyManager.exportProxies(data.filePath, data.format);
            socket.emit('proxies-exported', { success: true, filePath: data.filePath });
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Масове тестування проксі
    socket.on('test-multiple-proxies', async (proxyIds) => {
        try {
            const result = await proxyManager.testMultipleProxies(proxyIds);
            socket.emit('proxies-bulk-tested', result);
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Очищення неактивних проксі
    socket.on('cleanup-proxies', async (timeout) => {
        try {
            const result = await proxyManager.cleanupInactiveProxies(timeout);
            socket.emit('proxies-cleaned', result);
            io.emit('proxies-list', proxyManager.getAllProxies());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Тестування проксі
    socket.on('test-proxy', async (proxyId) => {
        try {
            const result = await proxyManager.testProxy(proxyId);
            socket.emit('proxy-tested', { id: proxyId, result });
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Видалення проксі
    socket.on('delete-proxy', async (proxyId) => {
        try {
            await proxyManager.deleteProxy(proxyId);
            socket.emit('proxy-deleted', { id: proxyId });
            io.emit('proxies-list', proxyManager.getAllProxies());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Запуск Twitter бота
    socket.on('start-twitter-bot', async (config) => {
        try {
            const session = await browserManager.startTwitterBot(config);
            socket.emit('bot-started', session);
            io.emit('bot-status', browserManager.getBotStatus());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Зупинка Twitter бота
    socket.on('stop-twitter-bot', async (sessionId) => {
        try {
            await browserManager.stopTwitterBot(sessionId);
            socket.emit('bot-stopped', { sessionId });
            io.emit('bot-status', browserManager.getBotStatus());
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });
    
    // Очищення логів
    socket.on('clear-logs', () => {
        browserManager.clearLogs();
        socket.emit('logs-cleared');
    });
    
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// API Routes
app.get('/api/status', (req, res) => {
    res.json({
        message: 'Advanced Antidetect Browser API is running!',
        status: 'success',
        timestamp: new Date().toISOString(),
        profiles: profileManager.getAllProfiles().length,
        browsers: browserManager.getAllBrowsers().length,
        proxies: proxyManager.getAllProxies().length
    });
});

// Profile routes
app.get('/api/profiles', (req, res) => {
    res.json(profileManager.getAllProfiles());
});

app.post('/api/profiles', async (req, res) => {
    try {
        const profile = await profileManager.createProfile(req.body);
        res.json(profile);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Масове створення профілів
app.post('/api/profiles/bulk', async (req, res) => {
    try {
        const { profiles } = req.body;
        const result = await profileManager.createMultipleProfiles(profiles);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Створення профілів з шаблону
app.post('/api/profiles/template', async (req, res) => {
    try {
        const { template, count, prefix = 'Profile' } = req.body;
        const result = await profileManager.createProfilesFromTemplate(template, count, prefix);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Створення профілів з User-Agent
app.post('/api/profiles/useragents', async (req, res) => {
    try {
        const { userAgents, prefix = 'Profile', baseConfig = {} } = req.body;
        const result = await profileManager.createProfilesWithUserAgents(userAgents, prefix, baseConfig);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Створення профілів країн
app.post('/api/profiles/countries', async (req, res) => {
    try {
        const { countries, prefix = 'Country' } = req.body;
        const result = await profileManager.createCountryProfiles(countries, prefix);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Створення профілів з розмірами екрану
app.post('/api/profiles/viewports', async (req, res) => {
    try {
        const { viewports, prefix = 'Viewport', baseConfig = {} } = req.body;
        const result = await profileManager.createViewportProfiles(viewports, prefix, baseConfig);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Створення профілів з тексту
app.post('/api/profiles/text', async (req, res) => {
    try {
        const { profileText, format = 'json' } = req.body;
        const result = await profileManager.createProfilesFromText(profileText, format);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Створення профілів з файлу
app.post('/api/profiles/file', async (req, res) => {
    try {
        const { filePath, format = 'json' } = req.body;
        const result = await profileManager.createProfilesFromFile(filePath, format);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Експорт профілів
app.post('/api/profiles/export', async (req, res) => {
    try {
        const { filePath, format = 'json' } = req.body;
        const result = await profileManager.exportProfiles(filePath, format);
        res.json({ success: true, filePath });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Масове видалення профілів
app.delete('/api/profiles/bulk', async (req, res) => {
    try {
        const { profileIds } = req.body;
        const result = await profileManager.deleteMultipleProfiles(profileIds);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Клонування профілю
app.post('/api/profiles/clone', async (req, res) => {
    try {
        const { profileId, newName } = req.body;
        const result = await profileManager.cloneProfile(profileId, newName);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/profiles/:id', async (req, res) => {
    try {
        await profileManager.deleteProfile(req.params.id);
        res.json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Browser routes
app.get('/api/browsers', (req, res) => {
    res.json(browserManager.getAllBrowsers());
});

app.post('/api/browsers', async (req, res) => {
    try {
        const profile = profileManager.getProfile(req.body.profileId);
        if (!profile) {
            return res.status(400).json({ error: 'Profile not found' });
        }
        
        const browser = await browserManager.createBrowser(profile, req.body.options);
        res.json(browser);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/browsers/:id', async (req, res) => {
    try {
        await browserManager.closeBrowser(req.params.id);
        res.json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Proxy routes
app.get('/api/proxies', (req, res) => {
    res.json(proxyManager.getAllProxies());
});

app.post('/api/proxies', async (req, res) => {
    try {
        const proxy = await proxyManager.addProxy(req.body);
        res.json(proxy);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Масове додавання проксі з тексту
app.post('/api/proxies/bulk-text', async (req, res) => {
    try {
        const { proxyText, defaultType = 'http' } = req.body;
        const result = await proxyManager.addProxiesFromText(proxyText, defaultType);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Масове додавання проксі з файлу
app.post('/api/proxies/bulk-file', async (req, res) => {
    try {
        const { filePath, defaultType = 'http' } = req.body;
        const result = await proxyManager.addProxiesFromFile(filePath, defaultType);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Експорт проксі
app.post('/api/proxies/export', async (req, res) => {
    try {
        const { filePath, format = 'txt' } = req.body;
        const result = await proxyManager.exportProxies(filePath, format);
        res.json({ success: true, filePath });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Масове тестування проксі
app.post('/api/proxies/test-multiple', async (req, res) => {
    try {
        const { proxyIds } = req.body;
        const result = await proxyManager.testMultipleProxies(proxyIds);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Очищення неактивних проксі
app.post('/api/proxies/cleanup', async (req, res) => {
    try {
        const { timeout = 5000 } = req.body;
        const result = await proxyManager.cleanupInactiveProxies(timeout);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/proxies/:id', async (req, res) => {
    try {
        await proxyManager.deleteProxy(req.params.id);
        res.json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/proxies/:id/test', async (req, res) => {
    try {
        const result = await proxyManager.testProxy(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Twitter bot routes
app.post('/api/browsers/:id/login-twitter', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const result = await browserManager.loginToTwitter(req.params.id, { username, password });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/browsers/:id/twitter-action', async (req, res) => {
    try {
        const { action, params } = req.body;
        if (!action) {
            return res.status(400).json({ error: 'Action required' });
        }

        const result = await browserManager.performTwitterAction(req.params.id, action, params);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Browser view route
app.get('/browser/:id', (req, res) => {
    const browser = browserManager.getBrowser(req.params.id);
    if (!browser) {
        return res.status(404).send('Browser not found');
    }
    
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Browser ${req.params.id}</title>
            <style>
                body { margin: 0; padding: 0; overflow: hidden; }
                iframe { width: 100vw; height: 100vh; border: none; }
            </style>
        </head>
        <body>
            <iframe src="/browser/${req.params.id}/page" frameborder="0"></iframe>
        </body>
        </html>
    `;
    res.send(html);
});

// Browser page route
app.get('/browser/:id/page', async (req, res) => {
    try {
        const browser = browserManager.getBrowser(req.params.id);
        if (!browser) {
            return res.status(404).send('Browser not found');
        }
        
        // Тут буде логіка для відображення сторінки браузера
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Browser ${req.params.id}</title>
                <style>
                    body { 
                        font-family: Arial, sans-serif; 
                        margin: 20px; 
                        background: #f5f5f5; 
                        text-align: center;
                    }
                    .browser-info {
                        background: white;
                        padding: 20px;
                        border-radius: 8px;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        max-width: 600px;
                        margin: 0 auto;
                    }
                    .status {
                        padding: 8px 16px;
                        border-radius: 20px;
                        font-weight: bold;
                        margin: 10px 0;
                    }
                    .status.active { background: #d4edda; color: #155724; }
                    .status.inactive { background: #f8d7da; color: #721c24; }
                </style>
            </head>
            <body>
                <div class="browser-info">
                    <h1>🌐 Browser ${req.params.id.substring(0, 8)}</h1>
                    <div class="status ${browser.status === 'active' ? 'active' : 'inactive'}">
                        ${browser.status.toUpperCase()}
                    </div>
                    <p><strong>Profile:</strong> ${browser.profile.name}</p>
                    <p><strong>Type:</strong> ${browser.profile.type}</p>
                    ${browser.proxy ? `<p><strong>Proxy:</strong> ${browser.proxy.host}:${browser.proxy.port}</p>` : ''}
                    <p><strong>Created:</strong> ${new Date(browser.createdAt).toLocaleString()}</p>
                    <p><em>Browser interface will be available here</em></p>
                </div>
            </body>
            </html>
        `);
    } catch (error) {
        res.status(500).send('Error loading browser');
    }
});

// Розширена dashboard
app.get('/advanced-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'ui/advanced-dashboard.html'));
});

// Redirect root to advanced dashboard
app.get('/', (req, res) => {
    res.redirect('/advanced-dashboard');
});

// Start server
server.listen(port, () => {
    console.log(`🚀 Advanced Antidetect Browser Pro Server running on http://localhost:${port}`);
    console.log(`📊 Advanced Dashboard available at http://localhost:${port}/advanced-dashboard`);
    console.log(`🔧 API available at http://localhost:${port}/api`);
    console.log(`📁 Profiles: ${profileManager.getAllProfiles().length}`);
    console.log(`🌐 Browsers: ${browserManager.getAllBrowsers().length}`);
    console.log(`🛡️ Anti-detection features enabled`);
    console.log(`🐦 Twitter integration ready`);
    console.log(`🌍 Proxy management enabled`);
}); 