const fs = require('fs-extra');
const path = require('path');
const { chromium } = require('playwright');

class ProxyManager {
    constructor() {
        this.proxies = new Map();
        this.proxiesFile = path.join(__dirname, '../../data/proxies.json');
        this.init();
    }

    async init() {
        try {
            await fs.ensureDir(path.dirname(this.proxiesFile));
            await this.loadProxies();
            console.log('✅ ProxyManager initialized');
        } catch (error) {
            console.error('❌ ProxyManager init error:', error);
        }
    }

    // Генерація унікального ID
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    // Завантаження проксі з файлу
    async loadProxies() {
        try {
            if (await fs.pathExists(this.proxiesFile)) {
                const data = await fs.readFile(this.proxiesFile, 'utf8');
                const proxies = JSON.parse(data);
                proxies.forEach(proxy => {
                    this.proxies.set(proxy.id, proxy);
                });
            }
        } catch (error) {
            console.error('Error loading proxies:', error);
        }
    }

    // Збереження проксі в файл
    async saveProxies() {
        try {
            const proxiesArray = Array.from(this.proxies.values());
            await fs.writeFile(this.proxiesFile, JSON.stringify(proxiesArray, null, 2));
        } catch (error) {
            console.error('Error saving proxies:', error);
        }
    }

    // Додавання нового проксі
    async addProxy(proxyData) {
        const proxy = {
            id: this.generateId(),
            host: proxyData.host,
            port: proxyData.port,
            type: proxyData.type || 'http',
            username: proxyData.username || null,
            password: proxyData.password || null,
            country: proxyData.country || 'unknown',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastTested: null,
            testResult: null
        };

        this.proxies.set(proxy.id, proxy);
        await this.saveProxies();
        
        console.log(`🌍 Proxy added: ${proxy.host}:${proxy.port} (${proxy.type})`);
        return proxy;
    }

    // Отримання проксі за ID
    getProxy(proxyId) {
        return this.proxies.get(proxyId);
    }

    // Отримання всіх проксі
    getAllProxies() {
        return Array.from(this.proxies.values());
    }

    // Отримання активних проксі
    getActiveProxies() {
        return Array.from(this.proxies.values()).filter(proxy => proxy.status === 'active');
    }

    // Отримання випадкового активного проксі
    getRandomProxy() {
        const activeProxies = this.getActiveProxies();
        if (activeProxies.length === 0) return null;
        return activeProxies[Math.floor(Math.random() * activeProxies.length)];
    }

    // Отримання проксі за країною
    getProxiesByCountry(country) {
        return Array.from(this.proxies.values()).filter(proxy => proxy.country === country);
    }

    // Отримання проксі за типом
    getProxiesByType(type) {
        return Array.from(this.proxies.values()).filter(proxy => proxy.type === type);
    }

    // Тестування проксі
    async testProxy(proxyId) {
        const proxy = this.getProxy(proxyId);
        if (!proxy) {
            throw new Error('Proxy not found');
        }

        try {
            console.log(`🧪 Testing proxy: ${proxy.host}:${proxy.port}`);
            
            const proxyConfig = this.buildProxyConfig(proxy);
            const browser = await chromium.launch({
                headless: true,
                proxy: proxyConfig
            });

            const context = await browser.newContext();
            const page = await context.newPage();
            
            const startTime = Date.now();
            await page.goto('https://httpbin.org/ip', { timeout: 10000 });
            const endTime = Date.now();
            
            const response = await page.textContent('body');
            const ipInfo = JSON.parse(response);
            
            await browser.close();

            const result = {
                success: true,
                responseTime: endTime - startTime,
                ip: ipInfo.origin,
                timestamp: new Date().toISOString()
            };

            // Оновлення статусу проксі
            proxy.lastTested = new Date().toISOString();
            proxy.testResult = result;
            proxy.status = 'active';
            
            await this.saveProxies();
            
            console.log(`✅ Proxy test successful: ${proxy.host}:${proxy.port} (${result.responseTime}ms)`);
            return result;

        } catch (error) {
            console.error(`❌ Proxy test failed: ${proxy.host}:${proxy.port}`, error.message);
            
            // Оновлення статусу проксі
            proxy.lastTested = new Date().toISOString();
            proxy.testResult = {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
            proxy.status = 'inactive';
            
            await this.saveProxies();
            
            throw new Error(`Proxy test failed: ${error.message}`);
        }
    }

    // Масове тестування проксі
    async testAllProxies() {
        const proxies = this.getAllProxies();
        const results = [];
        
        console.log(`🧪 Testing ${proxies.length} proxies...`);
        
        for (const proxy of proxies) {
            try {
                const result = await this.testProxy(proxy.id);
                results.push({ proxyId: proxy.id, success: true, result });
            } catch (error) {
                results.push({ proxyId: proxy.id, success: false, error: error.message });
            }
            
            // Затримка між тестами
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        console.log(`✅ Proxy testing completed. ${results.filter(r => r.success).length}/${results.length} working`);
        return results;
    }

    // Побудова конфігурації проксі для Playwright
    buildProxyConfig(proxy) {
        const config = {
            server: `${proxy.host}:${proxy.port}`
        };

        if (proxy.username && proxy.password) {
            config.username = proxy.username;
            config.password = proxy.password;
        }

        return config;
    }

    // Оновлення проксі
    async updateProxy(proxyId, updates) {
        const proxy = this.getProxy(proxyId);
        if (!proxy) {
            throw new Error('Proxy not found');
        }

        Object.assign(proxy, updates);
        proxy.updatedAt = new Date().toISOString();
        
        await this.saveProxies();
        console.log(`🔄 Proxy updated: ${proxy.host}:${proxy.port}`);
        return proxy;
    }

    // Видалення проксі
    async deleteProxy(proxyId) {
        const proxy = this.getProxy(proxyId);
        if (!proxy) {
            throw new Error('Proxy not found');
        }

        this.proxies.delete(proxyId);
        await this.saveProxies();
        
        console.log(`🗑️ Proxy deleted: ${proxy.host}:${proxy.port}`);
        return { id: proxyId };
    }

    // Видалення всіх проксі
    async deleteAllProxies() {
        const proxyCount = this.proxies.size;
        if (proxyCount === 0) {
            return { deleted: 0, message: 'No proxies to delete' };
        }

        this.proxies.clear();
        await this.saveProxies();
        
        console.log(`🗑️ All ${proxyCount} proxies deleted`);
        return { deleted: proxyCount, message: `Successfully deleted ${proxyCount} proxies` };
    }

    // Отримання статистики проксі
    getStats() {
        const proxies = this.getAllProxies();
        const stats = {
            total: proxies.length,
            active: proxies.filter(p => p.status === 'active').length,
            inactive: proxies.filter(p => p.status === 'inactive').length,
            byType: {},
            byCountry: {}
        };

        // Статистика за типом
        proxies.forEach(proxy => {
            stats.byType[proxy.type] = (stats.byType[proxy.type] || 0) + 1;
        });

        // Статистика за країною
        proxies.forEach(proxy => {
            stats.byCountry[proxy.country] = (stats.byCountry[proxy.country] || 0) + 1;
        });

        return stats;
    }

    // Імпорт проксі з файлу
    async importFromFile(filePath) {
        try {
            const data = await fs.readFile(filePath, 'utf8');
            const proxies = JSON.parse(data);
            
            let imported = 0;
            for (const proxyData of proxies) {
                try {
                    await this.addProxy(proxyData);
                    imported++;
                } catch (error) {
                    console.error(`Failed to import proxy: ${proxyData.host}:${proxyData.port}`, error.message);
                }
            }
            
            console.log(`📥 Imported ${imported} proxies from file`);
            return { imported, total: proxies.length };
        } catch (error) {
            throw new Error(`Failed to import proxies: ${error.message}`);
        }
    }

    /**
     * Масове додавання проксі з тексту з покращеним логуванням
     * @param {string} proxyText - Текст з проксі (один на рядок)
     * @param {string} defaultType - Тип проксі за замовчуванням
     * @returns {Array} Масив доданих проксі
     */
    async addProxiesFromText(proxyText, defaultType = 'http') {
        try {
            const lines = proxyText.trim().split('\n');
            const addedProxies = [];
            const errors = [];
            const typeStats = {};

            console.log(`📥 Починаю обробку ${lines.length} рядків з проксі...`);

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line || line.startsWith('#')) continue;

                try {
                    const proxy = this.parseProxyLine(line, defaultType);
                    if (proxy) {
                        const addedProxy = await this.addProxy(proxy);
                        addedProxies.push(addedProxy);
                        
                        // Статистика за типами
                        typeStats[proxy.type] = (typeStats[proxy.type] || 0) + 1;
                        
                        console.log(`✅ Рядок ${i + 1}: ${proxy.host}:${proxy.port} (${proxy.type})`);
                    }
                } catch (error) {
                    errors.push(`Рядок ${i + 1}: ${error.message}`);
                    console.error(`❌ Рядок ${i + 1}: ${error.message}`);
                }
            }

            // Виводимо статистику
            console.log('\n📊 Статистика імпорту:');
            console.log(`   Загалом оброблено: ${lines.length} рядків`);
            console.log(`   Успішно додано: ${addedProxies.length} проксі`);
            console.log(`   Помилок: ${errors.length}`);
            
            if (Object.keys(typeStats).length > 0) {
                console.log('   Розподіл за типами:');
                Object.entries(typeStats).forEach(([type, count]) => {
                    console.log(`     ${type.toUpperCase()}: ${count}`);
                });
            }

            return {
                success: true,
                added: addedProxies,
                total: lines.length,
                successful: addedProxies.length,
                failed: errors.length,
                errors: errors,
                typeStats: typeStats
            };
        } catch (error) {
            console.error('❌ Помилка масового додавання проксі:', error);
            throw error;
        }
    }

    /**
     * Автоматичне визначення типу проксі на основі порту
     * @param {number} port - Порт проксі
     * @returns {string} Тип проксі
     */
    detectProxyTypeByPort(port) {
        // Відомі порти для різних типів проксі
        const portTypes = {
            // HTTP проксі
            80: 'http', 8080: 'http', 3128: 'http', 8888: 'http',
            // HTTPS проксі
            443: 'https', 8443: 'https', 9443: 'https',
            // SOCKS проксі
            1080: 'socks5', 1081: 'socks5', 1082: 'socks5',
            1083: 'socks5', 1084: 'socks5', 1085: 'socks5',
            1086: 'socks5', 1087: 'socks5', 1088: 'socks5',
            1089: 'socks5', 1090: 'socks5',
            // SOCKS4 порти
            4145: 'socks4', 9050: 'socks4',
            // Інші популярні порти
            8118: 'http', 8123: 'http', 9150: 'socks5'
        };

        return portTypes[port] || 'http'; // За замовчуванням HTTP
    }

    /**
     * Парсинг рядка проксі з автоматичним визначенням типу
     * @param {string} line - Рядок з проксі
     * @param {string} defaultType - Тип за замовчуванням
     * @returns {Object} Об'єкт проксі
     */
    parseProxyLine(line, defaultType = 'http') {
        // Формати підтримки:
        // 1. host:port
        // 2. host:port:username:password
        // 3. type://host:port
        // 4. type://username:password@host:port
        // 5. host:port:type
        // 6. host:port:username:password:type

        let type = defaultType;
        let host, port, username, password;

        // Видаляємо зайві пробіли
        line = line.trim();

        // Перевіряємо формат type://username:password@host:port
        const urlMatch = line.match(/^(\w+):\/\/([^:]+):([^@]+)@([^:]+):(\d+)$/);
        if (urlMatch) {
            type = urlMatch[1];
            username = urlMatch[2];
            password = urlMatch[3];
            host = urlMatch[4];
            port = parseInt(urlMatch[5]);
        } else {
            // Перевіряємо формат type://host:port
            const simpleUrlMatch = line.match(/^(\w+):\/\/([^:]+):(\d+)$/);
            if (simpleUrlMatch) {
                type = simpleUrlMatch[1];
                host = simpleUrlMatch[2];
                port = parseInt(simpleUrlMatch[3]);
            } else {
                // Перевіряємо формат host:port:username:password:type
                const parts = line.split(':');
                if (parts.length === 5) {
                    host = parts[0];
                    port = parseInt(parts[1]);
                    username = parts[2];
                    password = parts[3];
                    type = parts[4];
                } else if (parts.length === 4) {
                    // Перевіряємо чи це host:port:username:password або host:port:username:type
                    if (isNaN(parseInt(parts[3]))) {
                        // Якщо четвертий елемент не число, то це тип
                        host = parts[0];
                        port = parseInt(parts[1]);
                        username = parts[2];
                        type = parts[3];
                    } else {
                        // Якщо четвертий елемент число, то це password
                        host = parts[0];
                        port = parseInt(parts[1]);
                        username = parts[2];
                        password = parts[3];
                    }
                } else if (parts.length === 3) {
                    // Перевіряємо чи це host:port:type або host:port:username
                    if (isNaN(parseInt(parts[2]))) {
                        // Якщо третій елемент не число, то це тип
                        host = parts[0];
                        port = parseInt(parts[1]);
                        type = parts[2];
                    } else {
                        // Якщо третій елемент число, то це username
                        host = parts[0];
                        port = parseInt(parts[1]);
                        username = parts[2];
                    }
                } else if (parts.length === 2) {
                    host = parts[0];
                    port = parseInt(parts[1]);
                } else {
                    throw new Error(`Неправильний формат: ${line}`);
                }
            }
        }

        // Валідація
        if (!host || !port || port < 1 || port > 65535) {
            throw new Error(`Неправильний хост або порт: ${line}`);
        }

        // Автоматичне визначення типу, якщо не вказано або неправильний
        const validTypes = ['http', 'https', 'socks4', 'socks5'];
        if (!type || !validTypes.includes(type.toLowerCase())) {
            type = this.detectProxyTypeByPort(port);
            console.log(`🔍 Автоматично визначено тип проксі ${host}:${port} як ${type}`);
        }

        return {
            name: `${type.toUpperCase()} - ${host}:${port}`,
            type: type.toLowerCase(),
            host: host,
            port: port,
            username: username || null,
            password: password || null,
            country: 'Unknown',
            city: 'Unknown'
        };
    }

    /**
     * Масове додавання проксі з файлу
     * @param {string} filePath - Шлях до файлу
     * @param {string} defaultType - Тип проксі за замовчуванням
     * @returns {Array} Масив доданих проксі
     */
    async addProxiesFromFile(filePath, defaultType = 'http') {
        try {
            const fs = require('fs-extra');
            const proxyText = await fs.readFile(filePath, 'utf8');
            return await this.addProxiesFromText(proxyText, defaultType);
        } catch (error) {
            console.error('❌ Помилка читання файлу проксі:', error);
            throw error;
        }
    }

    /**
     * Експорт проксі в файл
     * @param {string} filePath - Шлях до файлу
     * @param {string} format - Формат експорту (txt, json, csv)
     * @returns {boolean} Успішність експорту
     */
    async exportProxies(filePath, format = 'txt') {
        try {
            const fs = require('fs-extra');
            const proxies = this.getAllProxies();
            let content = '';

            switch (format.toLowerCase()) {
                case 'txt':
                    content = proxies.map(proxy => 
                        `${proxy.type}://${proxy.username ? proxy.username + ':' + proxy.password + '@' : ''}${proxy.host}:${proxy.port}`
                    ).join('\n');
                    break;

                case 'json':
                    content = JSON.stringify(proxies, null, 2);
                    break;

                case 'csv':
                    content = 'name,type,host,port,username,password,country,city\n';
                    content += proxies.map(proxy => 
                        `"${proxy.name}","${proxy.type}","${proxy.host}",${proxy.port},"${proxy.username || ''}","${proxy.password || ''}","${proxy.country}","${proxy.city}"`
                    ).join('\n');
                    break;

                default:
                    throw new Error(`Непідтримуваний формат: ${format}`);
            }

            await fs.writeFile(filePath, content, 'utf8');
            console.log(`✅ Експортовано ${proxies.length} проксі в ${filePath}`);
            return true;
        } catch (error) {
            console.error('❌ Помилка експорту проксі:', error);
            throw error;
        }
    }

    /**
     * Масове тестування проксі
     * @param {Array} proxyIds - Масив ID проксі для тестування
     * @returns {Object} Результати тестування
     */
    async testMultipleProxies(proxyIds) {
        try {
            const results = [];
            const promises = proxyIds.map(async (proxyId) => {
                try {
                    const result = await this.testProxy(proxyId);
                    return { id: proxyId, success: true, result };
                } catch (error) {
                    return { id: proxyId, success: false, error: error.message };
                }
            });

            const testResults = await Promise.all(promises);
            
            const successful = testResults.filter(r => r.success);
            const failed = testResults.filter(r => !r.success);

            return {
                total: proxyIds.length,
                successful: successful.length,
                failed: failed.length,
                results: testResults
            };
        } catch (error) {
            console.error('❌ Помилка масового тестування проксі:', error);
            throw error;
        }
    }

    /**
     * Видалення неактивних проксі
     * @param {number} timeout - Таймаут для тестування (мс)
     * @returns {Object} Результати очищення
     */
    async cleanupInactiveProxies(timeout = 5000) {
        try {
            const proxies = this.getAllProxies();
            const toDelete = [];

            for (const proxy of proxies) {
                try {
                    const result = await Promise.race([
                        this.testProxy(proxy.id),
                        new Promise((_, reject) => 
                            setTimeout(() => reject(new Error('Timeout')), timeout)
                        )
                    ]);
                    
                    if (!result.success) {
                        toDelete.push(proxy.id);
                    }
                } catch (error) {
                    toDelete.push(proxy.id);
                }
            }

            // Видаляємо неактивні проксі
            for (const proxyId of toDelete) {
                await this.deleteProxy(proxyId);
            }

            return {
                total: proxies.length,
                deleted: toDelete.length,
                remaining: proxies.length - toDelete.length
            };
        } catch (error) {
            console.error('❌ Помилка очищення проксі:', error);
            throw error;
        }
    }

    // Перевірка доступності проксі
    async checkProxyHealth(proxyId) {
        const proxy = this.getProxy(proxyId);
        if (!proxy) {
            throw new Error('Proxy not found');
        }

        try {
            const result = await this.testProxy(proxyId);
            return {
                healthy: true,
                responseTime: result.responseTime,
                ip: result.ip
            };
        } catch (error) {
            return {
                healthy: false,
                error: error.message
            };
        }
    }

    // Отримання рекомендацій для проксі
    getRecommendations() {
        const stats = this.getStats();
        const recommendations = [];

        if (stats.total === 0) {
            recommendations.push('No proxies configured. Add some proxies to get started.');
        }

        if (stats.inactive > stats.active) {
            recommendations.push('Many proxies are inactive. Consider testing them or removing inactive ones.');
        }

        if (stats.byType.http && !stats.byType.https) {
            recommendations.push('Consider adding HTTPS proxies for better security.');
        }

        if (stats.byCountry.unknown > stats.total * 0.5) {
            recommendations.push('Many proxies have unknown country. Set country information for better organization.');
        }

        return recommendations;
    }

    // Експорт проксі в файл
    async exportToFile(filePath) {
        try {
            const proxies = this.getAllProxies();
            await fs.writeFile(filePath, JSON.stringify(proxies, null, 2));
            console.log(`📤 Exported ${proxies.length} proxies to file`);
            return { exported: proxies.length };
        } catch (error) {
            throw new Error(`Failed to export proxies: ${error.message}`);
        }
    }

    // Закриття з'єднання
    async close() {
        try {
            await this.saveProxies();
            console.log('✅ ProxyManager closed successfully');
        } catch (error) {
            console.error('❌ Error closing ProxyManager:', error);
        }
    }
}

module.exports = ProxyManager; 