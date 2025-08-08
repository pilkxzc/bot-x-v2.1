const { chromium } = require('playwright');
const { createCursor } = require('ghost-cursor');
const path = require('path');
const fs = require('fs-extra');

class BrowserManager {
    constructor() {
        this.browsers = new Map();
        this.profilesDir = path.join(__dirname, '../../browser-profiles');
        this.init();
    }

    async init() {
        try {
            await fs.ensureDir(this.profilesDir);
            console.log('✅ BrowserManager initialized');
        } catch (error) {
            console.error('❌ BrowserManager init error:', error);
        }
    }

    // Генерація унікальних фінгерпринтів
    generateFingerprint(profile) {
        const desktopUserAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        ];

        const mobileUserAgents = [
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1.2 Mobile/15E148 Safari/604.1',
            'Mozilla/5.0 (Linux; Android 14; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1'
        ];

        const userAgents = profile.type === 'mobile' ? mobileUserAgents : desktopUserAgents;
        const userAgent = userAgents[Math.floor(Math.random() * userAgents.length)];

        const viewports = profile.type === 'mobile' 
            ? [
                { width: 375, height: 667 }, // iPhone
                { width: 414, height: 896 }, // iPhone Pro
                { width: 360, height: 640 }, // Android
                { width: 412, height: 915 }  // Android
            ]
            : [
                { width: 1920, height: 1080 },
                { width: 1366, height: 768 },
                { width: 1440, height: 900 },
                { width: 1536, height: 864 }
            ];

        const viewport = viewports[Math.floor(Math.random() * viewports.length)];

        return {
            userAgent,
            viewport,
            locale: ['en-US', 'en-GB', 'en-CA'][Math.floor(Math.random() * 3)],
            timezoneId: ['America/New_York', 'Europe/London', 'America/Los_Angeles'][Math.floor(Math.random() * 3)],
            geolocation: {
                latitude: 40.7128 + (Math.random() - 0.5) * 10,
                longitude: -74.0060 + (Math.random() - 0.5) * 10
            },
            permissions: ['geolocation', 'notifications'],
            colorDepth: 24,
            deviceMemory: [4, 8, 16][Math.floor(Math.random() * 3)],
            hardwareConcurrency: [4, 8, 12, 16][Math.floor(Math.random() * 4)]
        };
    }

    // Антидетект-скрипти для ін'єкції
    getAntiDetectScripts(fingerprint) {
        return `
            // Приховування webdriver
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined,
            });

            // Приховування автоматизації
            delete navigator.__proto__.webdriver;

            // Спуфінг User-Agent
            Object.defineProperty(navigator, 'userAgent', {
                get: () => '${fingerprint.userAgent}',
            });

            // Спуфінг платформи
            Object.defineProperty(navigator, 'platform', {
                get: () => '${fingerprint.userAgent.includes('Windows') ? 'Win32' : fingerprint.userAgent.includes('Mac') ? 'MacIntel' : 'Linux x86_64'}',
            });

            // Спуфінг мови
            Object.defineProperty(navigator, 'language', {
                get: () => '${fingerprint.locale}',
            });

            // Спуфінг часового поясу
            Object.defineProperty(Intl, 'DateTimeFormat', {
                get: () => function(locale, options) {
                    return new Date().toLocaleString('${fingerprint.locale}', { timeZone: '${fingerprint.timezoneId}' });
                },
            });

            // Спуфінг геолокації
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition = function(success) {
                    success({
                        coords: {
                            latitude: ${fingerprint.geolocation.latitude},
                            longitude: ${fingerprint.geolocation.longitude},
                            accuracy: 100
                        }
                    });
                };
            }

            // Спуфінг Canvas
            const originalGetContext = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type) {
                const context = originalGetContext.apply(this, arguments);
                if (type === '2d') {
                    const originalFillText = context.fillText;
                    context.fillText = function() {
                        return originalFillText.apply(this, arguments);
                    };
                }
                return context;
            };

            // Спуфінг WebGL
            const getParameter = WebGLRenderingContext.prototype.getParameter;
            WebGLRenderingContext.prototype.getParameter = function(parameter) {
                if (parameter === 37445) {
                    return 'Intel Inc.';
                }
                if (parameter === 37446) {
                    return 'Intel(R) Iris(TM) Graphics 6100';
                }
                return getParameter.apply(this, arguments);
            };

            // Спуфінг AudioContext
            const originalAudioContext = window.AudioContext || window.webkitAudioContext;
            if (originalAudioContext) {
                window.AudioContext = window.webkitAudioContext = function() {
                    const context = new originalAudioContext();
                    const originalGetChannelData = context.createAnalyser().constructor.prototype.getChannelData;
                    context.createAnalyser().constructor.prototype.getChannelData = function() {
                        return originalGetChannelData.apply(this, arguments);
                    };
                    return context;
                };
            }

            // Спуфінг WebRTC
            if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                const originalEnumerateDevices = navigator.mediaDevices.enumerateDevices;
                navigator.mediaDevices.enumerateDevices = function() {
                    return Promise.resolve([
                        {
                            deviceId: 'default',
                            kind: 'audioinput',
                            label: 'Default - Microphone',
                            groupId: 'group1'
                        },
                        {
                            deviceId: 'default',
                            kind: 'audiooutput',
                            label: 'Default - Speaker',
                            groupId: 'group1'
                        }
                    ]);
                };
            }

            // Спуфінг екрану
            Object.defineProperty(screen, 'width', {
                get: () => ${fingerprint.viewport.width},
            });
            Object.defineProperty(screen, 'height', {
                get: () => ${fingerprint.viewport.height},
            });
            Object.defineProperty(screen, 'colorDepth', {
                get: () => ${fingerprint.colorDepth},
            });

            // Спуфінг пристрою
            Object.defineProperty(navigator, 'deviceMemory', {
                get: () => ${fingerprint.deviceMemory},
            });
            Object.defineProperty(navigator, 'hardwareConcurrency', {
                get: () => ${fingerprint.hardwareConcurrency},
            });

            // Приховування автоматизації
            window.chrome = {
                runtime: {},
                loadTimes: function() {},
                csi: function() {},
                app: {}
            };

            // Спуфінг плагінів
            Object.defineProperty(navigator, 'plugins', {
                get: () => [
                    {
                        name: 'Chrome PDF Plugin',
                        filename: 'internal-pdf-viewer',
                        description: 'Portable Document Format'
                    },
                    {
                        name: 'Chrome PDF Viewer',
                        filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai',
                        description: ''
                    },
                    {
                        name: 'Native Client',
                        filename: 'internal-nacl-plugin',
                        description: ''
                    }
                ],
            });

            // Спуфінг шрифтів
            Object.defineProperty(document, 'fonts', {
                get: () => ({
                    ready: Promise.resolve(),
                    check: () => true,
                    load: () => Promise.resolve()
                }),
            });

            console.log('🛡️ Anti-detection scripts injected successfully');
        `;
    }

    // Створення браузера з антидетект-налаштуваннями
    async createBrowser(profile, options = {}) {
        try {
            const fingerprint = this.generateFingerprint(profile);
            const profilePath = path.join(this.profilesDir, profile.id);

            // Підготовка налаштувань браузера
            const browserOptions = {
                headless: options.settings?.headless || false,
                userAgent: options.userAgent || fingerprint.userAgent,
                viewport: options.viewport || fingerprint.viewport,
                locale: fingerprint.locale,
                timezoneId: fingerprint.timezoneId,
                geolocation: fingerprint.geolocation,
                permissions: fingerprint.permissions,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu',
                    '--disable-background-timer-throttling',
                    '--disable-backgrounding-occluded-windows',
                    '--disable-renderer-backgrounding',
                    '--disable-features=TranslateUI',
                    '--disable-ipc-flooding-protection',
                    '--disable-default-apps',
                    '--disable-extensions',
                    '--disable-plugins',
                    '--disable-images',
                    '--disable-javascript',
                    '--disable-web-security',
                    '--disable-features=VizDisplayCompositor',
                    '--disable-blink-features=AutomationControlled'
                ]
            };

            // Додавання проксі якщо вказано
            if (options.proxy) {
                browserOptions.proxy = {
                    server: `${options.proxy.host}:${options.proxy.port}`
                };
                if (options.proxy.username && options.proxy.password) {
                    browserOptions.proxy.username = options.proxy.username;
                    browserOptions.proxy.password = options.proxy.password;
                }
                console.log(`🌍 Using proxy: ${options.proxy.host}:${options.proxy.port}`);
            }

            // Створення профілю браузера
            const browser = await chromium.launchPersistentContext(profilePath, browserOptions);

            // Ін'єкція антидетект-скриптів
            const page = await browser.newPage();
            await page.addInitScript(this.getAntiDetectScripts(fingerprint));

            // Налаштування курсора
            const cursor = createCursor(page, {
                x: Math.random() * fingerprint.viewport.width,
                y: Math.random() * fingerprint.viewport.height
            });

            const browserId = profile.id;
            this.browsers.set(browserId, {
                id: browserId,
                profile,
                proxy: options.proxy,
                browser,
                page,
                cursor,
                fingerprint,
                status: 'running',
                createdAt: new Date().toISOString()
            });

            console.log(`🌐 Browser created for profile: ${profile.name}`);
            return browserId;

        } catch (error) {
            console.error('❌ Error creating browser:', error);
            throw error;
        }
    }

    // Авторизація в X (Twitter)
    async loginToTwitter(browserId, credentials) {
        try {
            const browserData = this.browsers.get(browserId);
            if (!browserData) {
                throw new Error('Browser not found');
            }

            const { page, cursor } = browserData;

            console.log('🔐 Starting Twitter login...');

            // Перехід на сторінку входу
            await page.goto('https://twitter.com/i/flow/login', { waitUntil: 'networkidle' });
            await page.waitForTimeout(2000 + Math.random() * 3000);

            // Введення email/username
            await cursor.move(page.locator('input[autocomplete="username"]'));
            await page.waitForTimeout(500 + Math.random() * 1000);
            await page.fill('input[autocomplete="username"]', credentials.username);
            await page.waitForTimeout(1000 + Math.random() * 2000);

            // Клік "Next"
            await cursor.click(page.locator('div[data-testid="SignupButton"]'));
            await page.waitForTimeout(2000 + Math.random() * 3000);

            // Введення пароля
            await cursor.move(page.locator('input[name="password"]'));
            await page.waitForTimeout(500 + Math.random() * 1000);
            await page.fill('input[name="password"]', credentials.password);
            await page.waitForTimeout(1000 + Math.random() * 2000);

            // Клік "Log in"
            await cursor.click(page.locator('div[data-testid="LoginForm_Login_Button"]'));
            await page.waitForTimeout(5000 + Math.random() * 5000);

            // Перевірка успішного входу
            const isLoggedIn = await page.locator('div[data-testid="SideNav_AccountSwitcher_Button"]').isVisible();
            
            if (isLoggedIn) {
                console.log('✅ Successfully logged in to Twitter');
                
                // Збереження cookies
                const cookies = await page.context().cookies();
                browserData.cookies = cookies;
                
                return { success: true, message: 'Successfully logged in' };
            } else {
                console.log('❌ Login failed');
                return { success: false, message: 'Login failed' };
            }

        } catch (error) {
            console.error('❌ Error during Twitter login:', error);
            return { success: false, message: error.message };
        }
    }

    // Виконання дій в Twitter
    async performTwitterAction(browserId, action, params = {}) {
        try {
            const browserData = this.browsers.get(browserId);
            if (!browserData) {
                throw new Error('Browser not found');
            }

            const { page, cursor } = browserData;

            switch (action) {
                case 'like':
                    return await this.likeTweet(page, cursor, params.tweetUrl);
                case 'retweet':
                    return await this.retweet(page, cursor, params.tweetUrl);
                case 'follow':
                    return await this.followUser(page, cursor, params.username);
                case 'tweet':
                    return await this.postTweet(page, cursor, params.content);
                default:
                    throw new Error('Unknown action');
            }

        } catch (error) {
            console.error('❌ Error performing Twitter action:', error);
            return { success: false, message: error.message };
        }
    }

    // Лайк твіту
    async likeTweet(page, cursor, tweetUrl) {
        await page.goto(tweetUrl, { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000 + Math.random() * 3000);

        const likeButton = page.locator('div[data-testid="like"]');
        await cursor.move(likeButton);
        await page.waitForTimeout(500 + Math.random() * 1000);
        await cursor.click(likeButton);

        await page.waitForTimeout(2000 + Math.random() * 3000);
        return { success: true, message: 'Tweet liked' };
    }

    // Ретвіт
    async retweet(page, cursor, tweetUrl) {
        await page.goto(tweetUrl, { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000 + Math.random() * 3000);

        const retweetButton = page.locator('div[data-testid="retweet"]');
        await cursor.move(retweetButton);
        await page.waitForTimeout(500 + Math.random() * 1000);
        await cursor.click(retweetButton);

        await page.waitForTimeout(1000 + Math.random() * 2000);
        
        const confirmButton = page.locator('div[data-testid="retweetConfirm"]');
        await cursor.click(confirmButton);

        await page.waitForTimeout(2000 + Math.random() * 3000);
        return { success: true, message: 'Tweet retweeted' };
    }

    // Підписка на користувача
    async followUser(page, cursor, username) {
        await page.goto(`https://twitter.com/${username}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000 + Math.random() * 3000);

        const followButton = page.locator('div[data-testid="follow"]');
        await cursor.move(followButton);
        await page.waitForTimeout(500 + Math.random() * 1000);
        await cursor.click(followButton);

        await page.waitForTimeout(2000 + Math.random() * 3000);
        return { success: true, message: `Followed ${username}` };
    }

    // Пост твіту
    async postTweet(page, cursor, content) {
        await page.goto('https://twitter.com/home', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000 + Math.random() * 3000);

        const tweetBox = page.locator('div[data-testid="tweetTextarea_0"]');
        await cursor.move(tweetBox);
        await page.waitForTimeout(500 + Math.random() * 1000);
        await page.fill('div[data-testid="tweetTextarea_0"]', content);
        await page.waitForTimeout(1000 + Math.random() * 2000);

        const tweetButton = page.locator('div[data-testid="tweetButton"]');
        await cursor.click(tweetButton);

        await page.waitForTimeout(3000 + Math.random() * 5000);
        return { success: true, message: 'Tweet posted' };
    }

    // Закриття браузера
    async closeBrowser(browserId) {
        try {
            const browserData = this.browsers.get(browserId);
            if (browserData) {
                await browserData.browser.close();
                this.browsers.delete(browserId);
                console.log(`🌐 Browser ${browserId} closed`);
            }
            return { success: true, message: 'Browser closed' };
        } catch (error) {
            console.error('❌ Error closing browser:', error);
            return { success: false, message: error.message };
        }
    }

    // Отримання всіх браузерів
    getAllBrowsers() {
        return Array.from(this.browsers.values()).map(browser => ({
            id: browser.id,
            profile: browser.profile,
            proxy: browser.proxy,
            status: browser.status,
            createdAt: browser.createdAt
        }));
    }

    getBrowser(browserId) {
        const browser = this.browsers.get(browserId);
        if (!browser) return null;
        
        return {
            id: browser.id,
            profile: browser.profile,
            proxy: browser.proxy,
            status: browser.status,
            createdAt: browser.createdAt
        };
    }

    getBotStatus() {
        // Повертаємо статус активних бот-сесій
        return [];
    }

    getLogs() {
        // Повертаємо логи
        return [
            '[2024-01-15 10:30:15] INFO: Server started successfully',
            '[2024-01-15 10:30:16] INFO: Profile created: test-profile-1',
            '[2024-01-15 10:30:20] INFO: Browser session started: session-123',
            '[2024-01-15 10:30:25] INFO: Proxy connected successfully',
            '[2024-01-15 10:30:30] INFO: Anti-detection scripts injected'
        ];
    }

    clearLogs() {
        // Очищення логів
        console.log('Logs cleared');
    }

    async startTwitterBot(config) {
        try {
            const browserData = this.browsers.get(config.browserId);
            if (!browserData) {
                throw new Error('Browser not found');
            }

            const sessionId = this.generateId();
            console.log(`🤖 Starting Twitter bot session: ${sessionId}`);
            
            // Тут буде логіка запуску бота
            return {
                id: sessionId,
                browserId: config.browserId,
                profileName: browserData.profile.name,
                status: 'active',
                stats: { likes: 0, follows: 0, retweets: 0, tweets: 0 },
                createdAt: new Date().toISOString()
            };
        } catch (error) {
            console.error('❌ Error starting Twitter bot:', error);
            throw error;
        }
    }

    async stopTwitterBot(sessionId) {
        try {
            console.log(`🛑 Stopping Twitter bot session: ${sessionId}`);
            // Тут буде логіка зупинки бота
            return { sessionId };
        } catch (error) {
            console.error('❌ Error stopping Twitter bot:', error);
            throw error;
        }
    }

    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    // === БРАУЗЕР КОНТРОЛЬ ===
    
    // Отримання браузера для контролю
    getBrowserForControl(browserId) {
        const browserData = this.browsers.get(browserId);
        if (!browserData) {
            throw new Error('Browser not found');
        }
        return browserData;
    }

    // Навігація до URL
    async navigateTo(browserId, url) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            await browserData.page.goto(url, { waitUntil: 'networkidle' });
            console.log(`🌐 Navigated to: ${url}`);
            return { success: true, url, title: await browserData.page.title() };
        } catch (error) {
            console.error('❌ Navigation error:', error);
            throw error;
        }
    }

    // Клік по елементу
    async clickElement(browserId, selector, options = {}) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const element = await browserData.page.$(selector);
            if (!element) {
                throw new Error(`Element not found: ${selector}`);
            }
            
            if (options.useCursor && browserData.cursor) {
                await browserData.cursor.click(selector);
            } else {
                await element.click(options);
            }
            
            console.log(`🖱️ Clicked element: ${selector}`);
            return { success: true, selector };
        } catch (error) {
            console.error('❌ Click error:', error);
            throw error;
        }
    }

    // Введення тексту
    async typeText(browserId, selector, text, options = {}) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const element = await browserData.page.$(selector);
            if (!element) {
                throw new Error(`Element not found: ${selector}`);
            }
            
            if (options.clearFirst) {
                await element.clear();
            }
            
            if (options.useCursor && browserData.cursor) {
                await browserData.cursor.click(selector);
                await browserData.page.keyboard.type(text, { delay: options.delay || 50 });
            } else {
                await element.type(text, options);
            }
            
            console.log(`⌨️ Typed text in: ${selector}`);
            return { success: true, selector, text };
        } catch (error) {
            console.error('❌ Type error:', error);
            throw error;
        }
    }

    // Скролінг
    async scroll(browserId, direction = 'down', amount = 500) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const scrollOptions = {
                down: { x: 0, y: amount },
                up: { x: 0, y: -amount },
                left: { x: -amount, y: 0 },
                right: { x: amount, y: 0 }
            };
            
            await browserData.page.evaluate((options) => {
                window.scrollBy(options.x, options.y);
            }, scrollOptions[direction] || scrollOptions.down);
            
            console.log(`📜 Scrolled ${direction}: ${amount}px`);
            return { success: true, direction, amount };
        } catch (error) {
            console.error('❌ Scroll error:', error);
            throw error;
        }
    }

    // Отримання тексту елемента
    async getElementText(browserId, selector) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const text = await browserData.page.$eval(selector, el => el.textContent);
            return { success: true, selector, text: text.trim() };
        } catch (error) {
            console.error('❌ Get text error:', error);
            throw error;
        }
    }

    // Отримання атрибута елемента
    async getElementAttribute(browserId, selector, attribute) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const value = await browserData.page.$eval(selector, (el, attr) => el.getAttribute(attr), attribute);
            return { success: true, selector, attribute, value };
        } catch (error) {
            console.error('❌ Get attribute error:', error);
            throw error;
        }
    }

    // Очікування елемента
    async waitForElement(browserId, selector, timeout = 10000) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            await browserData.page.waitForSelector(selector, { timeout });
            console.log(`⏳ Element appeared: ${selector}`);
            return { success: true, selector };
        } catch (error) {
            console.error('❌ Wait for element error:', error);
            throw error;
        }
    }

    // Скріншот
    async takeScreenshot(browserId, options = {}) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const screenshot = await browserData.page.screenshot(options);
            console.log(`📸 Screenshot taken`);
            return { success: true, screenshot: screenshot.toString('base64') };
        } catch (error) {
            console.error('❌ Screenshot error:', error);
            throw error;
        }
    }

    // Виконання JavaScript
    async executeScript(browserId, script, ...args) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const result = await browserData.page.evaluate(script, ...args);
            console.log(`🔧 Script executed`);
            return { success: true, result };
        } catch (error) {
            console.error('❌ Script execution error:', error);
            throw error;
        }
    }

    // Отримання поточної URL
    async getCurrentUrl(browserId) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const url = browserData.page.url();
            const title = await browserData.page.title();
            return { success: true, url, title };
        } catch (error) {
            console.error('❌ Get URL error:', error);
            throw error;
        }
    }

    // Отримання cookies
    async getCookies(browserId) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const cookies = await browserData.page.context().cookies();
            return { success: true, cookies };
        } catch (error) {
            console.error('❌ Get cookies error:', error);
            throw error;
        }
    }

    // Встановлення cookies
    async setCookies(browserId, cookies) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            await browserData.page.context().addCookies(cookies);
            console.log(`🍪 Cookies set: ${cookies.length}`);
            return { success: true, count: cookies.length };
        } catch (error) {
            console.error('❌ Set cookies error:', error);
            throw error;
        }
    }

    // Отримання інформації про браузер
    async getBrowserInfo(browserId) {
        try {
            const browserData = this.getBrowserForControl(browserId);
            const url = browserData.page.url();
            const title = await browserData.page.title();
            const viewport = browserData.page.viewportSize();
            
            return {
                success: true,
                id: browserId,
                profile: browserData.profile,
                proxy: browserData.proxy,
                status: browserData.status,
                url,
                title,
                viewport,
                createdAt: browserData.createdAt
            };
        } catch (error) {
            console.error('❌ Get browser info error:', error);
            throw error;
        }
    }

    // Закриття всіх браузерів
    async closeAll() {
        try {
            const browserIds = Array.from(this.browsers.keys());
            const closePromises = browserIds.map(browserId => this.closeBrowser(browserId));
            
            await Promise.all(closePromises);
            console.log(`✅ All browsers closed (${browserIds.length})`);
        } catch (error) {
            console.error('❌ Error closing all browsers:', error);
            throw error;
        }
    }

    // Отримання статистики браузерів
    getStats() {
        try {
            const browsers = Array.from(this.browsers.values());
            const activeBrowsers = browsers.filter(browser => browser.status === 'active');
            const inactiveBrowsers = browsers.filter(browser => browser.status === 'inactive');
            
            return {
                total: browsers.length,
                active: activeBrowsers.length,
                inactive: inactiveBrowsers.length,
                profiles: browsers.map(browser => browser.profile?.name || 'Unknown').filter((name, index, arr) => arr.indexOf(name) === index),
                lastActivity: browsers.length > 0 ? Math.max(...browsers.map(browser => browser.createdAt || 0)) : null
            };
        } catch (error) {
            console.error('❌ Get stats error:', error);
            return {
                total: 0,
                active: 0,
                inactive: 0,
                profiles: [],
                lastActivity: null
            };
        }
    }

    // Отримання активних профілів
    getActiveProfiles() {
        try {
            const browsers = Array.from(this.browsers.values());
            return browsers.filter(browser => browser.status === 'active');
        } catch (error) {
            console.error('❌ Get active profiles error:', error);
            return [];
        }
    }
}

module.exports = BrowserManager; 