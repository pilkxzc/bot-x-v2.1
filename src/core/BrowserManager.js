const { chromium } = require('playwright');
const createCursor = require('ghost-cursor');
const path = require('path');
const fs = require('fs-extra');
const logger = require('../utils/logger');
const FingerprintManager = require('../fingerprint/FingerprintManager');

class BrowserManager {
    constructor() {
        this.browsers = new Map();
        this.pages = new Map();
        this.cursors = new Map();
        this.fingerprintManager = new FingerprintManager();
        this.userDataDir = path.join(__dirname, '../../data/browser-profiles');
    }

    async init() {
        try {
            await fs.ensureDir(this.userDataDir);
            logger.info('BrowserManager initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize BrowserManager:', error);
            throw error;
        }
    }

    // Створення нового браузера з профілем
    async createBrowser(profileId, profileData) {
        try {
            const fingerprint = this.fingerprintManager.generateFingerprint(profileId, profileData.type);
            const userDataPath = path.join(this.userDataDir, profileId);
            
            // Створення директорії для профілю
            await fs.ensureDir(userDataPath);

            // Налаштування аргументів браузера
            const args = [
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
                '--disable-web-security',
                '--disable-features=VizDisplayCompositor',
                '--disable-extensions',
                '--disable-plugins',
                '--disable-images',
                '--disable-javascript',
                '--disable-default-apps',
                '--disable-sync',
                '--disable-translate',
                '--hide-scrollbars',
                '--mute-audio',
                '--no-default-browser-check',
                '--safebrowsing-disable-auto-update',
                '--disable-client-side-phishing-detection',
                '--disable-component-update',
                '--disable-domain-reliability',
                '--disable-features=AudioServiceOutOfProcess',
                '--disable-hang-monitor',
                '--disable-prompt-on-repost',
                '--disable-background-networking',
                '--disable-background-timer-throttling',
                '--disable-backgrounding-occluded-windows',
                '--disable-breakpad',
                '--disable-component-extensions-with-background-pages',
                '--disable-features=TranslateUI,BlinkGenPropertyTrees',
                '--disable-ipc-flooding-protection',
                '--disable-renderer-backgrounding',
                '--enable-features=NetworkService,NetworkServiceLogging',
                '--force-color-profile=srgb',
                '--metrics-recording-only',
                '--no-first-run',
                '--password-store=basic',
                '--use-mock-keychain',
                '--disable-blink-features=AutomationControlled'
            ];

            // Додавання User-Agent
            if (fingerprint.userAgent) {
                args.push(`--user-agent=${fingerprint.userAgent}`);
            }

            // Налаштування проксі
            let proxy = null;
            if (profileData.proxy) {
                proxy = {
                    server: `${profileData.proxy.type}://${profileData.proxy.host}:${profileData.proxy.port}`,
                    username: profileData.proxy.username,
                    password: profileData.proxy.password
                };
            }

            // Запуск браузера
            const browser = await chromium.launchPersistentContext(userDataPath, {
                headless: false,
                args,
                proxy,
                viewport: {
                    width: fingerprint.screenResolution.width,
                    height: fingerprint.screenResolution.height
                },
                userAgent: fingerprint.userAgent,
                locale: fingerprint.language.split(',')[0],
                timezoneId: fingerprint.timezone,
                permissions: ['geolocation'],
                geolocation: { longitude: 0, latitude: 0 },
                colorScheme: 'light',
                reducedMotion: 'no-preference',
                forcedColors: 'none'
            });

            // Створення сторінки
            const page = await browser.newPage();
            
            // Ін'єкція антидетект-скриптів
            await this.injectAntidetectScripts(page, fingerprint);
            
            // Створення курсора
            const cursor = createCursor(page, {
                // Налаштування курсора для більш реалістичних рухів
                defaultTweenConfig: {
                    duration: 100,
                    easing: t => t
                }
            });

            // Збереження об'єктів
            this.browsers.set(profileId, browser);
            this.pages.set(profileId, page);
            this.cursors.set(profileId, cursor);

            logger.profile(profileId, 'browser created');
            return { browser, page, cursor, fingerprint };

        } catch (error) {
            logger.error(`Failed to create browser for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Ін'єкція антидетект-скриптів
    async injectAntidetectScripts(page, fingerprint) {
        try {
            const scripts = this.fingerprintManager.getAllInjectionScripts(fingerprint);
            
            await page.addInitScript(scripts);
            
            // Додаткові налаштування
            await page.evaluateOnNewDocument(() => {
                // Приховування автоматизації
                Object.defineProperty(navigator, 'webdriver', {
                    get: () => undefined,
                });

                // Приховування Playwright
                Object.defineProperty(navigator, 'plugins', {
                    get: () => [1, 2, 3, 4, 5],
                });

                // Емуляція справжнього браузера
                Object.defineProperty(navigator, 'languages', {
                    get: () => ['en-US', 'en'],
                });

                // Приховування автоматизації
                delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
                delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
                delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
            });

            logger.fingerprint(fingerprint.id, 'scripts injected');
        } catch (error) {
            logger.error('Failed to inject antidetect scripts:', error);
        }
    }

    // Отримання браузера за profileId
    getBrowser(profileId) {
        return this.browsers.get(profileId);
    }

    // Отримання сторінки за profileId
    getPage(profileId) {
        return this.pages.get(profileId);
    }

    // Отримання курсора за profileId
    getCursor(profileId) {
        return this.cursors.get(profileId);
    }

    // Навігація на сторінку
    async navigateTo(profileId, url, options = {}) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            const navigationOptions = {
                waitUntil: 'networkidle',
                timeout: 30000,
                ...options
            };

            await page.goto(url, navigationOptions);
            logger.profile(profileId, `navigated to ${url}`);
            
            return page;
        } catch (error) {
            logger.error(`Failed to navigate to ${url} for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Емуляція руху миші
    async moveMouse(profileId, x, y, options = {}) {
        try {
            const cursor = this.getCursor(profileId);
            if (!cursor) {
                throw new Error(`Cursor not found for profile ${profileId}`);
            }

            const moveOptions = {
                duration: 1000 + Math.random() * 2000, // 1-3 секунди
                ...options
            };

            await cursor.move(x, y, moveOptions);
            logger.profile(profileId, `mouse moved to (${x}, ${y})`);
        } catch (error) {
            logger.error(`Failed to move mouse for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Емуляція кліку
    async click(profileId, selector, options = {}) {
        try {
            const cursor = this.getCursor(profileId);
            const page = this.getPage(profileId);
            
            if (!cursor || !page) {
                throw new Error(`Cursor or page not found for profile ${profileId}`);
            }

            const clickOptions = {
                delay: 100 + Math.random() * 200, // 100-300ms затримка
                ...options
            };

            await cursor.click(selector, clickOptions);
            logger.profile(profileId, `clicked on ${selector}`);
        } catch (error) {
            logger.error(`Failed to click on ${selector} for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Емуляція введення тексту
    async type(profileId, selector, text, options = {}) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            const typeOptions = {
                delay: 50 + Math.random() * 100, // 50-150ms затримка між символами
                ...options
            };

            await page.type(selector, text, typeOptions);
            logger.profile(profileId, `typed text in ${selector}`);
        } catch (error) {
            logger.error(`Failed to type in ${selector} for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Отримання скріншоту
    async takeScreenshot(profileId, options = {}) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            const screenshotOptions = {
                fullPage: true,
                type: 'png',
                ...options
            };

            const screenshot = await page.screenshot(screenshotOptions);
            logger.profile(profileId, 'screenshot taken');
            
            return screenshot;
        } catch (error) {
            logger.error(`Failed to take screenshot for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Отримання cookies
    async getCookies(profileId) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            const cookies = await page.context().cookies();
            logger.profile(profileId, `retrieved ${cookies.length} cookies`);
            
            return cookies;
        } catch (error) {
            logger.error(`Failed to get cookies for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Встановлення cookies
    async setCookies(profileId, cookies) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            await page.context().addCookies(cookies);
            logger.profile(profileId, `set ${cookies.length} cookies`);
        } catch (error) {
            logger.error(`Failed to set cookies for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Отримання localStorage
    async getLocalStorage(profileId) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            const localStorage = await page.evaluate(() => {
                const data = {};
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    data[key] = localStorage.getItem(key);
                }
                return data;
            });

            logger.profile(profileId, `retrieved localStorage`);
            return localStorage;
        } catch (error) {
            logger.error(`Failed to get localStorage for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Встановлення localStorage
    async setLocalStorage(profileId, data) {
        try {
            const page = this.getPage(profileId);
            if (!page) {
                throw new Error(`Page not found for profile ${profileId}`);
            }

            await page.evaluate((storageData) => {
                Object.entries(storageData).forEach(([key, value]) => {
                    localStorage.setItem(key, value);
                });
            }, data);

            logger.profile(profileId, `set localStorage`);
        } catch (error) {
            logger.error(`Failed to set localStorage for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Отримання активних профілів
    getActiveProfiles() {
        return Array.from(this.browsers.keys());
    }

    // Закриття браузера для профілю
    async closeBrowser(profileId) {
        try {
            const browser = this.browsers.get(profileId);
            if (browser) {
                await browser.close();
                this.browsers.delete(profileId);
                this.pages.delete(profileId);
                this.cursors.delete(profileId);
                
                logger.profile(profileId, 'browser closed');
            }
        } catch (error) {
            logger.error(`Failed to close browser for profile ${profileId}:`, error);
            throw error;
        }
    }

    // Закриття всіх браузерів
    async closeAll() {
        try {
            const closePromises = Array.from(this.browsers.keys()).map(profileId => 
                this.closeBrowser(profileId)
            );
            
            await Promise.all(closePromises);
            logger.info('All browsers closed');
        } catch (error) {
            logger.error('Failed to close all browsers:', error);
            throw error;
        }
    }

    // Перевірка чи браузер активний
    isBrowserActive(profileId) {
        return this.browsers.has(profileId);
    }

    // Отримання статистики
    getStats() {
        return {
            activeBrowsers: this.browsers.size,
            activePages: this.pages.size,
            activeCursors: this.cursors.size,
            profiles: Array.from(this.browsers.keys())
        };
    }
}

module.exports = BrowserManager; 