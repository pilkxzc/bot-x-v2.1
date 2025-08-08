/**
 * 🌐 Advanced Antidetect Browser - API Examples
 * 
 * Приклади використання API для управління браузерами, профілями та проксі
 */

// Базовий URL сервера
const BASE_URL = 'http://localhost:3000';

// WebSocket з'єднання
const socket = io(BASE_URL);

// ============================================================================
// 📋 ПРИКЛАДИ РОБОТИ З ПРОФІЛЯМИ
// ============================================================================

/**
 * Створення нового профілю
 */
async function createProfile() {
    try {
        const response = await fetch(`${BASE_URL}/api/profiles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'My Desktop Profile',
                type: 'desktop',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                viewport: { width: 1920, height: 1080 },
                locale: 'en-US',
                timezone: 'America/New_York'
            })
        });
        
        const profile = await response.json();
        console.log('✅ Профіль створено:', profile);
        return profile;
    } catch (error) {
        console.error('❌ Помилка створення профілю:', error);
    }
}

/**
 * Отримання всіх профілів
 */
async function getProfiles() {
    try {
        const response = await fetch(`${BASE_URL}/api/profiles`);
        const profiles = await response.json();
        console.log('📋 Профілі:', profiles);
        return profiles;
    } catch (error) {
        console.error('❌ Помилка отримання профілів:', error);
    }
}

/**
 * Видалення профілю
 */
async function deleteProfile(profileId) {
    try {
        const response = await fetch(`${BASE_URL}/api/profiles/${profileId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            console.log('✅ Профіль видалено:', profileId);
        }
    } catch (error) {
        console.error('❌ Помилка видалення профілю:', error);
    }
}

// ============================================================================
// 🌍 ПРИКЛАДИ РОБОТИ З ПРОКСІ
// ============================================================================

/**
 * Додавання нового проксі
 */
async function addProxy() {
    try {
        const response = await fetch(`${BASE_URL}/api/proxies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'My HTTP Proxy',
                type: 'http',
                host: 'proxy.example.com',
                port: 8080,
                username: 'user',
                password: 'pass',
                country: 'US',
                city: 'New York'
            })
        });
        
        const proxy = await response.json();
        console.log('✅ Проксі додано:', proxy);
        return proxy;
    } catch (error) {
        console.error('❌ Помилка додавання проксі:', error);
    }
}

/**
 * Отримання всіх проксі
 */
async function getProxies() {
    try {
        const response = await fetch(`${BASE_URL}/api/proxies`);
        const proxies = await response.json();
        console.log('🌍 Проксі:', proxies);
        return proxies;
    } catch (error) {
        console.error('❌ Помилка отримання проксі:', error);
    }
}

/**
 * Тестування проксі
 */
async function testProxy(proxyId) {
    try {
        const response = await fetch(`${BASE_URL}/api/proxies/${proxyId}/test`, {
            method: 'POST'
        });
        
        const result = await response.json();
        console.log('🧪 Результат тестування проксі:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка тестування проксі:', error);
    }
}

/**
 * Видалення проксі
 */
async function deleteProxy(proxyId) {
    try {
        const response = await fetch(`${BASE_URL}/api/proxies/${proxyId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            console.log('✅ Проксі видалено:', proxyId);
        }
    } catch (error) {
        console.error('❌ Помилка видалення проксі:', error);
    }
}

// ============================================================================
// 🌐 ПРИКЛАДИ РОБОТИ З БРАУЗЕРАМИ
// ============================================================================

/**
 * Створення браузера з профілем та проксі
 */
async function createBrowser(profileId, proxyId = null) {
    try {
        const browserData = {
            profileId: profileId,
            proxyId: proxyId,
            options: {
                headless: false,
                userAgent: 'Custom User Agent String',
                viewport: { width: 1366, height: 768 },
                settings: {
                    headless: false,
                    incognito: false
                }
            }
        };
        
        const response = await fetch(`${BASE_URL}/api/browsers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(browserData)
        });
        
        const browser = await response.json();
        console.log('✅ Браузер створено:', browser);
        return browser;
    } catch (error) {
        console.error('❌ Помилка створення браузера:', error);
    }
}

/**
 * Отримання всіх браузерів
 */
async function getBrowsers() {
    try {
        const response = await fetch(`${BASE_URL}/api/browsers`);
        const browsers = await response.json();
        console.log('🌐 Браузери:', browsers);
        return browsers;
    } catch (error) {
        console.error('❌ Помилка отримання браузерів:', error);
    }
}

/**
 * Закриття браузера
 */
async function closeBrowser(browserId) {
    try {
        const response = await fetch(`${BASE_URL}/api/browsers/${browserId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            console.log('✅ Браузер закрито:', browserId);
        }
    } catch (error) {
        console.error('❌ Помилка закриття браузера:', error);
    }
}

// ============================================================================
// 🤖 ПРИКЛАДИ РОБОТИ З TWITTER BOT
// ============================================================================

/**
 * Логін в Twitter
 */
async function loginToTwitter(browserId, username, password) {
    try {
        const response = await fetch(`${BASE_URL}/api/browsers/${browserId}/login-twitter`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();
        console.log('✅ Логін в Twitter:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка логіну в Twitter:', error);
    }
}

/**
 * Виконання дії в Twitter
 */
async function performTwitterAction(browserId, action, params = {}) {
    try {
        const response = await fetch(`${BASE_URL}/api/browsers/${browserId}/twitter-action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, params })
        });
        
        const result = await response.json();
        console.log(`✅ Дія ${action} виконана:`, result);
        return result;
    } catch (error) {
        console.error('❌ Помилка виконання дії:', error);
    }
}

// Приклади дій в Twitter
async function likeTweet(browserId, tweetUrl) {
    return await performTwitterAction(browserId, 'like', { url: tweetUrl });
}

async function followUser(browserId, username) {
    return await performTwitterAction(browserId, 'follow', { username });
}

async function retweet(browserId, tweetUrl) {
    return await performTwitterAction(browserId, 'retweet', { url: tweetUrl });
}

async function postTweet(browserId, text) {
    return await performTwitterAction(browserId, 'tweet', { text });
}

// ============================================================================
// 📡 ПРИКЛАДИ РОБОТИ З WEBSOCKET
// ============================================================================

/**
 * Підключення до WebSocket та отримання даних в реальному часі
 */
function setupWebSocket() {
    // Підключення
    socket.on('connect', () => {
        console.log('🔌 WebSocket підключено');
        
        // Запит даних
        socket.emit('get-profiles');
        socket.emit('get-browsers');
        socket.emit('get-proxies');
        socket.emit('get-stats');
    });
    
    // Отримання профілів
    socket.on('profiles-list', (profiles) => {
        console.log('📋 Профілі (WebSocket):', profiles);
    });
    
    // Отримання браузерів
    socket.on('browsers-list', (browsers) => {
        console.log('🌐 Браузери (WebSocket):', browsers);
    });
    
    // Отримання проксі
    socket.on('proxies-list', (proxies) => {
        console.log('🌍 Проксі (WebSocket):', proxies);
    });
    
    // Отримання статистики
    socket.on('stats-updated', (stats) => {
        console.log('📊 Статистика:', stats);
    });
    
    // Отримання логів
    socket.on('logs-updated', (logs) => {
        console.log('📝 Логи:', logs);
    });
    
    // Обробка помилок
    socket.on('error', (error) => {
        console.error('❌ WebSocket помилка:', error);
    });
    
    // Відключення
    socket.on('disconnect', () => {
        console.log('🔌 WebSocket відключено');
    });
}

/**
 * Створення профілю через WebSocket
 */
function createProfileViaWebSocket(profileData) {
    socket.emit('create-profile', profileData);
}

/**
 * Створення браузера через WebSocket
 */
function createBrowserViaWebSocket(browserData) {
    socket.emit('create-browser', browserData);
}

/**
 * Додавання проксі через WebSocket
 */
function addProxyViaWebSocket(proxyData) {
    socket.emit('add-proxy', proxyData);
}

// ============================================================================
// 🎯 КОМПЛЕКСНІ ПРИКЛАДИ
// ============================================================================

/**
 * Повний приклад: створення профілю, проксі та браузера
 */
async function fullExample() {
    console.log('🚀 Початок комплексного прикладу...');
    
    // 1. Створення профілю
    const profile = await createProfile();
    if (!profile) return;
    
    // 2. Додавання проксі
    const proxy = await addProxy();
    if (!proxy) return;
    
    // 3. Створення браузера
    const browser = await createBrowser(profile.id, proxy.id);
    if (!browser) return;
    
    console.log('✅ Комплексний приклад завершено!');
    console.log('📋 Профіль:', profile.name);
    console.log('🌍 Проксі:', proxy.name);
    console.log('🌐 Браузер ID:', browser.id);
}

/**
 * Приклад автоматизації Twitter
 */
async function twitterAutomationExample(browserId, username, password) {
    console.log('🤖 Початок автоматизації Twitter...');
    
    // 1. Логін в Twitter
    const loginResult = await loginToTwitter(browserId, username, password);
    if (!loginResult.success) {
        console.error('❌ Помилка логіну в Twitter');
        return;
    }
    
    // 2. Виконання дій
    await likeTweet(browserId, 'https://twitter.com/example/status/123');
    await followUser(browserId, 'example_user');
    await postTweet(browserId, 'Hello from Advanced Antidetect Browser! 🚀');
    
    console.log('✅ Автоматизація Twitter завершена!');
}

// ============================================================================
// 🧪 ТЕСТУВАННЯ API
// ============================================================================

/**
 * Тестування всіх API endpoints
 */
async function testAllAPI() {
    console.log('🧪 Початок тестування API...');
    
    try {
        // Тест статусу сервера
        const statusResponse = await fetch(`${BASE_URL}/api/status`);
        const status = await statusResponse.json();
        console.log('✅ Статус сервера:', status);
        
        // Тест профілів
        const profiles = await getProfiles();
        console.log('✅ Профілі отримано:', profiles.length);
        
        // Тест проксі
        const proxies = await getProxies();
        console.log('✅ Проксі отримано:', proxies.length);
        
        // Тест браузерів
        const browsers = await getBrowsers();
        console.log('✅ Браузери отримано:', browsers.length);
        
        console.log('🎉 Всі API тести пройшли успішно!');
    } catch (error) {
        console.error('❌ Помилка тестування API:', error);
    }
}

// ============================================================================
// 📤 ЕКСПОРТ ФУНКЦІЙ
// ============================================================================

// Експорт для використання в інших файлах
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        // Профілі
        createProfile,
        getProfiles,
        deleteProfile,
        
        // Проксі
        addProxy,
        getProxies,
        testProxy,
        deleteProxy,
        
        // Браузери
        createBrowser,
        getBrowsers,
        closeBrowser,
        
        // Twitter
        loginToTwitter,
        performTwitterAction,
        likeTweet,
        followUser,
        retweet,
        postTweet,
        
        // WebSocket
        setupWebSocket,
        createProfileViaWebSocket,
        createBrowserViaWebSocket,
        addProxyViaWebSocket,
        
        // Комплексні приклади
        fullExample,
        twitterAutomationExample,
        testAllAPI
    };
}

// Автоматичне налаштування WebSocket при завантаженні
if (typeof window !== 'undefined') {
    setupWebSocket();
}

console.log('📚 API Examples завантажено!');
console.log('💡 Використовуйте функції для роботи з Advanced Antidetect Browser'); 