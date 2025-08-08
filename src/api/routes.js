const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');
const quantumRoutes = require('./quantum-routes');

// Middleware для обробки помилок
const errorHandler = (err, req, res, next) => {
    logger.error('API Error:', err);
    res.status(500).json({ error: err.message });
};

// Middleware для валідації
const validateProfile = (req, res, next) => {
    const { name, type, username, password } = req.body;
    
    if (!name || !username || !password) {
        return res.status(400).json({ error: 'Name, username and password are required' });
    }
    
    if (type && !['desktop', 'mobile'].includes(type)) {
        return res.status(400).json({ error: 'Type must be desktop or mobile' });
    }
    
    next();
};

const validateTwitterAction = (req, res, next) => {
    const { profileId, actions } = req.body;
    
    if (!profileId || !actions || !Array.isArray(actions)) {
        return res.status(400).json({ error: 'ProfileId and actions array are required' });
    }
    
    for (const action of actions) {
        if (!action.type) {
            return res.status(400).json({ error: 'Each action must have a type' });
        }
        
        switch (action.type) {
            case 'like':
                if (!action.tweetUrl) {
                    return res.status(400).json({ error: 'Like action requires tweetUrl' });
                }
                break;
            case 'follow':
                if (!action.username) {
                    return res.status(400).json({ error: 'Follow action requires username' });
                }
                break;
            case 'retweet':
                if (!action.tweetUrl) {
                    return res.status(400).json({ error: 'Retweet action requires tweetUrl' });
                }
                break;
            case 'tweet':
                if (!action.content) {
                    return res.status(400).json({ error: 'Tweet action requires content' });
                }
                break;
            case 'scroll':
                // duration is optional
                break;
            default:
                return res.status(400).json({ error: `Unknown action type: ${action.type}` });
        }
    }
    
    next();
};

// Профілі API
router.get('/profiles', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        const profiles = await profileManager.getAllProfiles();
        res.json(profiles);
    } catch (error) {
        next(error);
    }
});

router.get('/profiles/:id', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        const profile = await profileManager.getProfile(req.params.id);
        
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        
        res.json(profile);
    } catch (error) {
        next(error);
    }
});

router.post('/profiles', validateProfile, async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        const profile = await profileManager.createProfile(req.body);
        res.status(201).json(profile);
    } catch (error) {
        next(error);
    }
});

router.put('/profiles/:id', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        const profile = await profileManager.updateProfile(req.params.id, req.body);
        res.json(profile);
    } catch (error) {
        next(error);
    }
});

router.delete('/profiles/:id', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        await profileManager.deleteProfile(req.params.id);
        res.json({ message: 'Profile deleted successfully' });
    } catch (error) {
        next(error);
    }
});

// Cookies API
router.get('/profiles/:id/cookies', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        const cookies = await profileManager.getCookies(req.params.id);
        res.json(cookies);
    } catch (error) {
        next(error);
    }
});

router.post('/profiles/:id/cookies', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        await profileManager.saveCookies(req.params.id, req.body);
        res.json({ message: 'Cookies saved successfully' });
    } catch (error) {
        next(error);
    }
});

// LocalStorage API
router.get('/profiles/:id/localStorage/:domain', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        const data = await profileManager.getLocalStorage(req.params.id, req.params.domain);
        res.json(data);
    } catch (error) {
        next(error);
    }
});

router.post('/profiles/:id/localStorage/:domain', async (req, res, next) => {
    try {
        const profileManager = req.app.locals.profileManager;
        await profileManager.saveLocalStorage(req.params.id, req.params.domain, req.body);
        res.json({ message: 'LocalStorage saved successfully' });
    } catch (error) {
        next(error);
    }
});

// Twitter Bot API
router.post('/twitter/login', async (req, res, next) => {
    try {
        const { profileId } = req.body;
        
        if (!profileId) {
            return res.status(400).json({ error: 'ProfileId is required' });
        }
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions: [],
            settings: { maxActionsPerSession: 1 }
        });
        
        res.json({ sessionId, message: 'Login successful' });
    } catch (error) {
        next(error);
    }
});

router.post('/twitter/start', validateTwitterAction, async (req, res, next) => {
    try {
        const { profileId, actions, settings } = req.body;
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions,
            settings
        });
        
        res.json({ sessionId, message: 'Bot started successfully' });
    } catch (error) {
        next(error);
    }
});

router.post('/twitter/stop/:sessionId', async (req, res, next) => {
    try {
        const twitterBot = req.app.locals.twitterBot;
        await twitterBot.stopSession(req.params.sessionId);
        res.json({ message: 'Bot stopped successfully' });
    } catch (error) {
        next(error);
    }
});

router.get('/twitter/sessions', async (req, res, next) => {
    try {
        const twitterBot = req.app.locals.twitterBot;
        const sessions = twitterBot.getActiveSessions();
        res.json(sessions);
    } catch (error) {
        next(error);
    }
});

router.get('/twitter/stats', async (req, res, next) => {
    try {
        const twitterBot = req.app.locals.twitterBot;
        const stats = twitterBot.getStats();
        res.json(stats);
    } catch (error) {
        next(error);
    }
});

// Окремі дії Twitter
router.post('/twitter/like', async (req, res, next) => {
    try {
        const { profileId, tweetUrl } = req.body;
        
        if (!profileId || !tweetUrl) {
            return res.status(400).json({ error: 'ProfileId and tweetUrl are required' });
        }
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions: [{ type: 'like', tweetUrl }]
        });
        
        res.json({ sessionId, message: 'Like action started' });
    } catch (error) {
        next(error);
    }
});

router.post('/twitter/follow', async (req, res, next) => {
    try {
        const { profileId, username } = req.body;
        
        if (!profileId || !username) {
            return res.status(400).json({ error: 'ProfileId and username are required' });
        }
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions: [{ type: 'follow', username }]
        });
        
        res.json({ sessionId, message: 'Follow action started' });
    } catch (error) {
        next(error);
    }
});

router.post('/twitter/retweet', async (req, res, next) => {
    try {
        const { profileId, tweetUrl } = req.body;
        
        if (!profileId || !tweetUrl) {
            return res.status(400).json({ error: 'ProfileId and tweetUrl are required' });
        }
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions: [{ type: 'retweet', tweetUrl }]
        });
        
        res.json({ sessionId, message: 'Retweet action started' });
    } catch (error) {
        next(error);
    }
});

router.post('/twitter/tweet', async (req, res, next) => {
    try {
        const { profileId, content } = req.body;
        
        if (!profileId || !content) {
            return res.status(400).json({ error: 'ProfileId and content are required' });
        }
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions: [{ type: 'tweet', content }]
        });
        
        res.json({ sessionId, message: 'Tweet action started' });
    } catch (error) {
        next(error);
    }
});

// Масові операції
router.post('/twitter/bulk-like', async (req, res, next) => {
    try {
        const { profileId, tweetUrls } = req.body;
        
        if (!profileId || !tweetUrls || !Array.isArray(tweetUrls)) {
            return res.status(400).json({ error: 'ProfileId and tweetUrls array are required' });
        }
        
        const actions = tweetUrls.map(url => ({ type: 'like', tweetUrl: url }));
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions
        });
        
        res.json({ sessionId, message: `Bulk like started for ${tweetUrls.length} tweets` });
    } catch (error) {
        next(error);
    }
});

router.post('/twitter/bulk-follow', async (req, res, next) => {
    try {
        const { profileId, usernames } = req.body;
        
        if (!profileId || !usernames || !Array.isArray(usernames)) {
            return res.status(400).json({ error: 'ProfileId and usernames array are required' });
        }
        
        const actions = usernames.map(username => ({ type: 'follow', username }));
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions
        });
        
        res.json({ sessionId, message: `Bulk follow started for ${usernames.length} users` });
    } catch (error) {
        next(error);
    }
});

// Автоматичні дії
router.post('/twitter/auto-like-hashtag', async (req, res, next) => {
    try {
        const { profileId, hashtag, count = 10 } = req.body;
        
        if (!profileId || !hashtag) {
            return res.status(400).json({ error: 'ProfileId and hashtag are required' });
        }
        
        const twitterBot = req.app.locals.twitterBot;
        const sessionId = await twitterBot.startSession({
            profileId,
            actions: [{ type: 'scroll', duration: 30000 }] // Спочатку скролінг для завантаження
        });
        
        // Запуск автоматичного лайку в окремому потоці
        setTimeout(async () => {
            try {
                await twitterBot.autoLikeByHashtag(sessionId, hashtag, count);
            } catch (error) {
                logger.error(`Auto like by hashtag failed:`, error);
            }
        }, 5000);
        
        res.json({ sessionId, message: `Auto like by hashtag #${hashtag} started` });
    } catch (error) {
        next(error);
    }
});

// Проксі API
router.get('/proxies', async (req, res, next) => {
    try {
        const proxyManager = req.app.locals.proxyManager;
        const proxies = proxyManager.getAllProxies();
        res.json(proxies);
    } catch (error) {
        next(error);
    }
});

router.post('/proxies', async (req, res, next) => {
    try {
        const { host, port, type, username, password } = req.body;
        
        if (!host || !port) {
            return res.status(400).json({ error: 'Host and port are required' });
        }
        
        const proxyManager = req.app.locals.proxyManager;
        const proxy = await proxyManager.addProxy({ host, port, type, username, password });
        res.status(201).json(proxy);
    } catch (error) {
        next(error);
    }
});

router.delete('/proxies/:id', async (req, res, next) => {
    try {
        const proxyManager = req.app.locals.proxyManager;
        await proxyManager.deleteProxy(req.params.id);
        res.json({ message: 'Proxy deleted successfully' });
    } catch (error) {
        next(error);
    }
});

// Test individual proxy
router.post('/proxies/:id/test', async (req, res, next) => {
    try {
        const proxyManager = req.app.locals.proxyManager;
        const result = await proxyManager.testProxy(req.params.id);
        res.json({ working: result.success });
    } catch (error) {
        res.json({ working: false, error: error.message });
    }
});

// Bulk add proxies
router.post('/proxies/bulk', async (req, res, next) => {
    try {
        const { proxies } = req.body;
        const proxyManager = req.app.locals.proxyManager;
        
        if (!Array.isArray(proxies)) {
            return res.status(400).json({ error: 'Proxies must be an array' });
        }
        
        let added = 0;
        for (const proxyData of proxies) {
            try {
                await proxyManager.addProxy(proxyData);
                added++;
            } catch (error) {
                logger.error(`Failed to add proxy ${proxyData.host}:${proxyData.port}:`, error.message);
            }
        }
        
        res.json({ added, total: proxies.length });
    } catch (error) {
        next(error);
    }
});

// Test all proxies
router.post('/proxies/test-all', async (req, res, next) => {
    try {
        const proxyManager = req.app.locals.proxyManager;
        const proxies = proxyManager.getAllProxies();
        let tested = 0;
        let working = 0;
        let failed = 0;
        
        for (const proxy of proxies) {
            try {
                const result = await proxyManager.testProxy(proxy.id);
                if (result.success) working++;
                else failed++;
                tested++;
            } catch (error) {
                failed++;
                tested++;
            }
        }
        
        res.json({ tested, working, failed });
    } catch (error) {
        next(error);
    }
});

// Cleanup non-working proxies
router.post('/proxies/cleanup', async (req, res, next) => {
    try {
        const proxyManager = req.app.locals.proxyManager;
        const proxies = proxyManager.getAllProxies();
        let removed = 0;
        
        for (const proxy of proxies) {
            try {
                const result = await proxyManager.testProxy(proxy.id);
                if (!result.success) {
                    await proxyManager.deleteProxy(proxy.id);
                    removed++;
                }
            } catch (error) {
                // If test fails, remove the proxy
                await proxyManager.deleteProxy(proxy.id);
                removed++;
            }
        }
        
        res.json({ removed });
    } catch (error) {
        next(error);
    }
});

// Bulk delete proxies
router.post('/proxies/bulk-delete', async (req, res, next) => {
    try {
        const { proxyIds } = req.body;
        const proxyManager = req.app.locals.proxyManager;
        
        if (!Array.isArray(proxyIds)) {
            return res.status(400).json({ error: 'Proxy IDs must be an array' });
        }
        
        let deleted = 0;
        for (const proxyId of proxyIds) {
            try {
                await proxyManager.deleteProxy(proxyId);
                deleted++;
            } catch (error) {
                logger.error(`Failed to delete proxy ${proxyId}:`, error.message);
            }
        }
        
        res.json({ deleted, total: proxyIds.length });
    } catch (error) {
        next(error);
    }
});

// Bulk test proxies
router.post('/proxies/bulk-test', async (req, res, next) => {
    try {
        const { proxyIds } = req.body;
        const proxyManager = req.app.locals.proxyManager;
        
        if (!Array.isArray(proxyIds)) {
            return res.status(400).json({ error: 'Proxy IDs must be an array' });
        }
        
        let tested = 0;
        let working = 0;
        let failed = 0;
        
        for (const proxyId of proxyIds) {
            try {
                const result = await proxyManager.testProxy(proxyId);
                if (result.success) working++;
                else failed++;
                tested++;
            } catch (error) {
                failed++;
                tested++;
            }
        }
        
        res.json({ tested, working, failed });
    } catch (error) {
        next(error);
    }
});

// Статистика API
router.get('/stats', async (req, res, next) => {
    try {
        const browserManager = req.app.locals.browserManager;
        const twitterBot = req.app.locals.twitterBot;
        const quantumProfileManager = req.app.locals.quantumProfileManager;
        
        // Get stats with error handling for each component
        const browserStats = browserManager.getStats();
        const twitterStats = twitterBot.getStats();
        const quantumStats = await quantumProfileManager.getQuantumProfilesStats().catch(err => {
            logger.error('Error getting quantum stats:', err);
            return { total: 0, active: 0, inactive: 0 };
        });
        
        const stats = {
            browser: browserStats,
            twitter: twitterStats,
            quantum: quantumStats,
            timestamp: new Date().toISOString()
        };
        
        res.json(stats);
    } catch (error) {
        logger.error('Error in /stats endpoint:', error);
        res.status(500).json({ 
            error: 'Failed to get stats',
            details: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Health check
router.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Server status
router.get('/status', (req, res) => {
    const browserManager = req.app.locals.browserManager;
    const twitterBot = req.app.locals.twitterBot;
    
    res.json({
        status: 'running',
        uptime: process.uptime(),
        activeProfiles: browserManager.getActiveProfiles().length,
        activeSessions: twitterBot.getActiveSessions().length
    });
});

// Квантові профілі API
router.use('/quantum', quantumRoutes);

// Обробка помилок
router.use(errorHandler);

module.exports = router; 