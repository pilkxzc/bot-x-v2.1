const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

class TwitterBot {
    constructor(browserManager, profileManager) {
        this.browserManager = browserManager;
        this.profileManager = profileManager;
        this.activeSessions = new Map();
        this.isRunning = false;
    }

    // Запуск сесії Twitter бота
    async startSession(config) {
        const sessionId = uuidv4();
        
        try {
            const { profileId, actions, settings } = config;
            
            // Отримання профілю
            const profile = await this.profileManager.getProfile(profileId);
            if (!profile) {
                throw new Error(`Profile ${profileId} not found`);
            }

            // Створення браузера
            const { browser, page, cursor } = await this.browserManager.createBrowser(profileId, profile);
            
            // Створення сесії в базі даних
            await this.profileManager.createSession(profileId);

            // Налаштування сесії
            const session = {
                id: sessionId,
                profileId,
                profile,
                browser,
                page,
                cursor,
                actions: actions || [],
                settings: {
                    delayBetweenActions: 5000 + Math.random() * 10000, // 5-15 секунд
                    maxActionsPerSession: 50,
                    randomizeDelays: true,
                    ...settings
                },
                stats: {
                    likes: 0,
                    follows: 0,
                    retweets: 0,
                    tweets: 0,
                    errors: 0,
                    startTime: new Date()
                },
                isActive: true
            };

            this.activeSessions.set(sessionId, session);
            
            // Запуск автоматизації
            this.runAutomation(sessionId);
            
            logger.bot(sessionId, 'started', { profileId, actions: actions.length });
            return sessionId;

        } catch (error) {
            logger.error(`Failed to start Twitter bot session:`, error);
            throw error;
        }
    }

    // Зупинка сесії
    async stopSession(sessionId) {
        try {
            const session = this.activeSessions.get(sessionId);
            if (!session) {
                throw new Error(`Session ${sessionId} not found`);
            }

            session.isActive = false;
            
            // Закриття браузера
            await this.browserManager.closeBrowser(session.profileId);
            
            // Завершення сесії в базі даних
            await this.profileManager.endSession(sessionId);
            
            this.activeSessions.delete(sessionId);
            
            logger.bot(sessionId, 'stopped', session.stats);
            
        } catch (error) {
            logger.error(`Failed to stop session ${sessionId}:`, error);
            throw error;
        }
    }

    // Зупинка всіх сесій
    async stopAllSessions() {
        try {
            const stopPromises = Array.from(this.activeSessions.keys()).map(sessionId => 
                this.stopSession(sessionId)
            );
            
            await Promise.all(stopPromises);
            logger.info('All Twitter bot sessions stopped');
            
        } catch (error) {
            logger.error('Failed to stop all sessions:', error);
            throw error;
        }
    }

    // Основна логіка автоматизації
    async runAutomation(sessionId) {
        const session = this.activeSessions.get(sessionId);
        if (!session) return;

        try {
            // Вхід в Twitter
            await this.loginToTwitter(session);
            
            // Виконання дій
            for (const action of session.actions) {
                if (!session.isActive) break;
                
                try {
                    await this.executeAction(session, action);
                    session.stats[action.type]++;
                    
                    // Затримка між діями
                    const delay = session.settings.randomizeDelays 
                        ? session.settings.delayBetweenActions + Math.random() * 5000
                        : session.settings.delayBetweenActions;
                    
                    await this.sleep(delay);
                    
                } catch (error) {
                    session.stats.errors++;
                    logger.error(`Error executing action ${action.type} in session ${sessionId}:`, error);
                }
            }
            
        } catch (error) {
            logger.error(`Automation error in session ${sessionId}:`, error);
        } finally {
            if (session.isActive) {
                await this.stopSession(sessionId);
            }
        }
    }

    // Вхід в Twitter
    async loginToTwitter(session) {
        try {
            const { page, cursor } = session;
            
            // Навігація на Twitter
            await page.goto('https://twitter.com/login', { waitUntil: 'networkidle' });
            
            // Перевірка чи вже залогінений
            const isLoggedIn = await page.evaluate(() => {
                return document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]') !== null;
            });
            
            if (isLoggedIn) {
                logger.bot(session.id, 'already logged in');
                return;
            }
            
            // Введення email/username
            await this.waitAndType(page, 'input[autocomplete="username"]', session.profile.username);
            await cursor.click('div[role="button"]:has-text("Next")');
            
            // Введення пароля
            await this.waitAndType(page, 'input[name="password"]', session.profile.password);
            await cursor.click('div[role="button"]:has-text("Log in")');
            
            // Очікування входу
            await page.waitForSelector('[data-testid="SideNav_AccountSwitcher_Button"]', { timeout: 30000 });
            
            logger.bot(session.id, 'logged in successfully');
            
        } catch (error) {
            logger.error(`Login failed for session ${session.id}:`, error);
            throw error;
        }
    }

    // Виконання дії
    async executeAction(session, action) {
        const { page, cursor } = session;
        
        switch (action.type) {
            case 'like':
                await this.likeTweet(session, action.tweetUrl);
                break;
                
            case 'follow':
                await this.followUser(session, action.username);
                break;
                
            case 'retweet':
                await this.retweet(session, action.tweetUrl);
                break;
                
            case 'tweet':
                await this.postTweet(session, action.content);
                break;
                
            case 'scroll':
                await this.scrollFeed(session, action.duration);
                break;
                
            default:
                throw new Error(`Unknown action type: ${action.type}`);
        }
    }

    // Лайк твіту
    async likeTweet(session, tweetUrl) {
        try {
            const { page, cursor } = session;
            
            // Навігація до твіту
            await page.goto(tweetUrl, { waitUntil: 'networkidle' });
            
            // Очікування завантаження твіту
            await page.waitForSelector('[data-testid="like"]', { timeout: 10000 });
            
            // Клік на лайк
            await cursor.click('[data-testid="like"]');
            
            // Перевірка чи лайкнуто
            await page.waitForSelector('[data-testid="like"][aria-pressed="true"]', { timeout: 5000 });
            
            logger.bot(session.id, 'liked tweet', { url: tweetUrl });
            
        } catch (error) {
            logger.error(`Failed to like tweet in session ${session.id}:`, error);
            throw error;
        }
    }

    // Підписка на користувача
    async followUser(session, username) {
        try {
            const { page, cursor } = session;
            
            // Навігація до профілю
            await page.goto(`https://twitter.com/${username}`, { waitUntil: 'networkidle' });
            
            // Очікування кнопки Follow
            await page.waitForSelector('[data-testid="follow"]', { timeout: 10000 });
            
            // Перевірка чи вже підписані
            const isFollowing = await page.evaluate(() => {
                const followButton = document.querySelector('[data-testid="follow"]');
                return followButton && followButton.textContent.includes('Following');
            });
            
            if (isFollowing) {
                logger.bot(session.id, 'already following user', { username });
                return;
            }
            
            // Клік на Follow
            await cursor.click('[data-testid="follow"]');
            
            // Перевірка чи підписались
            await page.waitForSelector('[data-testid="follow"][aria-pressed="true"]', { timeout: 5000 });
            
            logger.bot(session.id, 'followed user', { username });
            
        } catch (error) {
            logger.error(`Failed to follow user in session ${session.id}:`, error);
            throw error;
        }
    }

    // Ретвіт
    async retweet(session, tweetUrl) {
        try {
            const { page, cursor } = session;
            
            // Навігація до твіту
            await page.goto(tweetUrl, { waitUntil: 'networkidle' });
            
            // Очікування кнопки Retweet
            await page.waitForSelector('[data-testid="retweet"]', { timeout: 10000 });
            
            // Клік на Retweet
            await cursor.click('[data-testid="retweet"]');
            
            // Очікування меню ретвіту
            await page.waitForSelector('[data-testid="retweetConfirm"]', { timeout: 5000 });
            
            // Підтвердження ретвіту
            await cursor.click('[data-testid="retweetConfirm"]');
            
            logger.bot(session.id, 'retweeted', { url: tweetUrl });
            
        } catch (error) {
            logger.error(`Failed to retweet in session ${session.id}:`, error);
            throw error;
        }
    }

    // Постинг твіту
    async postTweet(session, content) {
        try {
            const { page, cursor } = session;
            
            // Навігація на головну сторінку
            await page.goto('https://twitter.com/home', { waitUntil: 'networkidle' });
            
            // Очікування поля для твіту
            await page.waitForSelector('[data-testid="tweetTextarea_0"]', { timeout: 10000 });
            
            // Введення тексту
            await this.waitAndType(page, '[data-testid="tweetTextarea_0"]', content);
            
            // Клік на Tweet
            await cursor.click('[data-testid="tweetButton"]');
            
            // Очікування підтвердження
            await page.waitForSelector('[data-testid="toast_success"]', { timeout: 10000 });
            
            logger.bot(session.id, 'posted tweet', { content: content.substring(0, 50) + '...' });
            
        } catch (error) {
            logger.error(`Failed to post tweet in session ${session.id}:`, error);
            throw error;
        }
    }

    // Скролінг стрічки
    async scrollFeed(session, duration = 30000) {
        try {
            const { page } = session;
            
            // Навігація на головну сторінку
            await page.goto('https://twitter.com/home', { waitUntil: 'networkidle' });
            
            const startTime = Date.now();
            
            while (Date.now() - startTime < duration && session.isActive) {
                await page.evaluate(() => {
                    window.scrollBy(0, 500);
                });
                
                await this.sleep(2000 + Math.random() * 3000); // 2-5 секунд
            }
            
            logger.bot(session.id, 'scrolled feed', { duration });
            
        } catch (error) {
            logger.error(`Failed to scroll feed in session ${session.id}:`, error);
            throw error;
        }
    }

    // Допоміжні методи
    async waitAndType(page, selector, text) {
        await page.waitForSelector(selector, { timeout: 10000 });
        await page.type(selector, text, { delay: 50 + Math.random() * 100 });
    }

    async sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Отримання активних сесій
    getActiveSessions() {
        return Array.from(this.activeSessions.values()).map(session => ({
            id: session.id,
            profileId: session.profileId,
            profileName: session.profile.name,
            stats: session.stats,
            isActive: session.isActive,
            startTime: session.stats.startTime
        }));
    }

    // Отримання статистики
    getStats() {
        const sessions = this.getActiveSessions();
        const totalStats = sessions.reduce((acc, session) => {
            Object.keys(session.stats).forEach(key => {
                if (key !== 'startTime') {
                    acc[key] = (acc[key] || 0) + session.stats[key];
                }
            });
            return acc;
        }, {});

        return {
            activeSessions: sessions.length,
            totalStats,
            sessions
        };
    }

    // Масові операції
    async likeMultipleTweets(sessionId, tweetUrls) {
        const session = this.activeSessions.get(sessionId);
        if (!session) throw new Error(`Session ${sessionId} not found`);

        for (const url of tweetUrls) {
            if (!session.isActive) break;
            
            try {
                await this.likeTweet(session, url);
                await this.sleep(3000 + Math.random() * 5000);
            } catch (error) {
                logger.error(`Failed to like tweet ${url}:`, error);
            }
        }
    }

    async followMultipleUsers(sessionId, usernames) {
        const session = this.activeSessions.get(sessionId);
        if (!session) throw new Error(`Session ${sessionId} not found`);

        for (const username of usernames) {
            if (!session.isActive) break;
            
            try {
                await this.followUser(session, username);
                await this.sleep(5000 + Math.random() * 10000);
            } catch (error) {
                logger.error(`Failed to follow user ${username}:`, error);
            }
        }
    }

    // Автоматичне виконання дій на основі хештегів
    async autoLikeByHashtag(sessionId, hashtag, count = 10) {
        const session = this.activeSessions.get(sessionId);
        if (!session) throw new Error(`Session ${sessionId} not found`);

        try {
            const { page, cursor } = session;
            
            // Пошук за хештегом
            await page.goto(`https://twitter.com/search?q=%23${hashtag}&src=typed_query&f=live`, { 
                waitUntil: 'networkidle' 
            });
            
            // Очікування завантаження твітів
            await page.waitForSelector('[data-testid="tweet"]', { timeout: 10000 });
            
            let likedCount = 0;
            
            while (likedCount < count && session.isActive) {
                // Знаходження твітів для лайку
                const tweets = await page.$$('[data-testid="tweet"]');
                
                for (const tweet of tweets) {
                    if (likedCount >= count || !session.isActive) break;
                    
                    try {
                        // Перевірка чи вже лайкнуто
                        const isLiked = await tweet.$('[data-testid="like"][aria-pressed="true"]');
                        if (isLiked) continue;
                        
                        // Клік на лайк
                        const likeButton = await tweet.$('[data-testid="like"]');
                        if (likeButton) {
                            await likeButton.click();
                            likedCount++;
                            await this.sleep(2000 + Math.random() * 3000);
                        }
                    } catch (error) {
                        logger.error(`Failed to like tweet in hashtag search:`, error);
                    }
                }
                
                // Скролінг для завантаження нових твітів
                await page.evaluate(() => window.scrollBy(0, 1000));
                await this.sleep(3000);
            }
            
            logger.bot(sessionId, 'auto liked by hashtag', { hashtag, count: likedCount });
            
        } catch (error) {
            logger.error(`Failed to auto like by hashtag in session ${sessionId}:`, error);
            throw error;
        }
    }
}

module.exports = TwitterBot; 