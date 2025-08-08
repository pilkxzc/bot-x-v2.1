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

    // Очищення неактивних проксі
    async cleanupInactiveProxies() {
        const inactiveProxies = Array.from(this.proxies.values()).filter(proxy => proxy.status === 'inactive');
        
        for (const proxy of inactiveProxies) {
            this.proxies.delete(proxy.id);
        }
        
        await this.saveProxies();
        console.log(`🧹 Cleaned up ${inactiveProxies.length} inactive proxies`);
        return { cleaned: inactiveProxies.length };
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
}

module.exports = ProxyManager; 