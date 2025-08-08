const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs-extra');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class ProfileManager {
    constructor() {
        this.dbPath = process.env.DB_PATH || path.join(__dirname, '../../data/profiles.json');
        this.db = null;
        this.encryptionKey = process.env.ENCRYPTION_KEY || 'default-encryption-key-32-chars';
    }

    async init() {
        try {
            // Створення директорії для бази даних
            await fs.ensureDir(path.dirname(this.dbPath));
            
            // Ініціалізація lowdb
            const adapter = new FileSync(this.dbPath);
            this.db = low(adapter);
            
            // Встановлення значень за замовчуванням
            this.db.defaults({
                profiles: [],
                cookies: [],
                localStorage: [],
                sessions: [],
                proxies: []
            }).write();
            
            logger.info('ProfileManager initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize ProfileManager:', error);
            throw error;
        }
    }

    // Шифрування даних
    encrypt(text) {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    }

    // Розшифрування даних
    decrypt(encryptedText) {
        const textParts = encryptedText.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedData = textParts.join(':');
        const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }

    // Створення профілю
    async createProfile(profileData) {
        const profileId = uuidv4();
        const profile = {
            id: profileId,
            name: profileData.name,
            type: profileData.type || 'desktop',
            userAgent: profileData.userAgent,
            fingerprint: profileData.fingerprint || {},
            proxy: profileData.proxy || null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true
        };

        this.db.get('profiles').push(profile).write();
        
        logger.info(`Profile created: ${profileData.name} (${profileId})`);
        return profile;
    }

    // Отримання всіх профілів
    async getAllProfiles() {
        return this.db.get('profiles').value();
    }

    // Отримання профілю за ID
    async getProfile(profileId) {
        const profile = this.db.get('profiles').find({ id: profileId }).value();
        
        if (!profile) {
            throw new Error('Profile not found');
        }

        return profile;
    }

    // Оновлення профілю
    async updateProfile(profileId, updateData) {
        const profile = await this.getProfile(profileId);
        
        const updatedProfile = {
            ...profile,
            ...updateData,
            updatedAt: new Date().toISOString()
        };

        this.db.get('profiles')
            .find({ id: profileId })
            .assign(updatedProfile)
            .write();
        
        logger.info(`Profile updated: ${profileId}`);
        return updatedProfile;
    }

    // Видалення профілю
    async deleteProfile(profileId) {
        const result = this.db.get('profiles')
            .remove({ id: profileId })
            .write();
        
        if (result.length === 0) {
            throw new Error('Profile not found');
        }
        
        logger.info(`Profile deleted: ${profileId}`);
        return { id: profileId };
    }

    // Збереження cookies
    async saveCookies(profileId, cookies) {
        // Видалення старих cookies
        this.db.get('cookies')
            .remove({ profileId })
            .write();
        
        // Додавання нових cookies
        const cookiesToSave = cookies.map(cookie => ({
            id: uuidv4(),
            profileId,
            domain: cookie.domain,
            name: cookie.name,
            value: this.encrypt(cookie.value),
            path: cookie.path || '/',
            expires: cookie.expires ? new Date(cookie.expires).toISOString() : null,
            secure: cookie.secure || false,
            httpOnly: cookie.httpOnly || false,
            createdAt: new Date().toISOString()
        }));

        this.db.get('cookies').push(...cookiesToSave).write();
        logger.info(`Cookies saved for profile: ${profileId}`);
    }

    // Отримання cookies
    async getCookies(profileId) {
        const cookies = this.db.get('cookies')
            .filter({ profileId })
            .value();
        
        return cookies.map(cookie => ({
            domain: cookie.domain,
            name: cookie.name,
            value: this.decrypt(cookie.value),
            path: cookie.path,
            expires: cookie.expires ? new Date(cookie.expires).getTime() : undefined,
            secure: cookie.secure,
            httpOnly: cookie.httpOnly
        }));
    }

    // Збереження localStorage
    async saveLocalStorage(profileId, domain, data) {
        // Видалення старих даних
        this.db.get('localStorage')
            .remove({ profileId, domain })
            .write();
        
        // Додавання нових даних
        const storageData = Object.entries(data).map(([key, value]) => ({
            id: uuidv4(),
            profileId,
            domain,
            key,
            value: this.encrypt(JSON.stringify(value)),
            createdAt: new Date().toISOString()
        }));

        this.db.get('localStorage').push(...storageData).write();
        logger.info(`LocalStorage saved for profile: ${profileId}, domain: ${domain}`);
    }

    // Отримання localStorage
    async getLocalStorage(profileId, domain) {
        const storage = this.db.get('localStorage')
            .filter({ profileId, domain })
            .value();
        
        const data = {};
        for (const item of storage) {
            data[item.key] = JSON.parse(this.decrypt(item.value));
        }
        
        return data;
    }

    // Створення сесії
    async createSession(profileId) {
        const sessionId = uuidv4();
        const session = {
            id: sessionId,
            profileId,
            status: 'active',
            startedAt: new Date().toISOString(),
            endedAt: null,
            activityCount: 0
        };

        this.db.get('sessions').push(session).write();
        
        logger.info(`Session created: ${sessionId} for profile: ${profileId}`);
        return session;
    }

    // Завершення сесії
    async endSession(sessionId) {
        const session = this.db.get('sessions')
            .find({ id: sessionId })
            .value();
        
        if (!session) {
            throw new Error('Session not found');
        }

        this.db.get('sessions')
            .find({ id: sessionId })
            .assign({
                status: 'ended',
                endedAt: new Date().toISOString()
            })
            .write();
        
        logger.info(`Session ended: ${sessionId}`);
        return { id: sessionId };
    }

    // Отримання активних сесій
    async getActiveSessions() {
        const sessions = this.db.get('sessions')
            .filter({ status: 'active' })
            .value();
        
        return sessions.map(session => {
            const profile = this.db.get('profiles')
                .find({ id: session.profileId })
                .value();
            
            return {
                id: session.id,
                profileId: session.profileId,
                profileName: profile ? profile.name : 'Unknown',
                status: session.status,
                startedAt: session.startedAt,
                activityCount: session.activityCount
            };
        });
    }

    // Додавання проксі
    async addProxy(proxyData) {
        const proxy = {
            id: uuidv4(),
            host: proxyData.host,
            port: proxyData.port,
            type: proxyData.type || 'http',
            username: proxyData.username || null,
            password: proxyData.password ? this.encrypt(proxyData.password) : null,
            isActive: true,
            lastUsed: null,
            successCount: 0,
            failCount: 0,
            createdAt: new Date().toISOString()
        };

        this.db.get('proxies').push(proxy).write();
        
        logger.info(`Proxy added: ${proxyData.host}:${proxyData.port}`);
        return proxy;
    }

    // Отримання випадкового проксі
    async getRandomProxy() {
        const activeProxies = this.db.get('proxies')
            .filter({ isActive: true })
            .value();
        
        if (activeProxies.length === 0) {
            return null;
        }
        
        const randomIndex = Math.floor(Math.random() * activeProxies.length);
        const proxy = activeProxies[randomIndex];
        
        return {
            id: proxy.id,
            host: proxy.host,
            port: proxy.port,
            type: proxy.type,
            username: proxy.username,
            password: proxy.password ? this.decrypt(proxy.password) : null,
            isActive: proxy.isActive,
            lastUsed: proxy.lastUsed,
            successCount: proxy.successCount,
            failCount: proxy.failCount
        };
    }

    // Отримання всіх проксі
    async getAllProxies() {
        const proxies = this.db.get('proxies').value();
        
        return proxies.map(proxy => ({
            id: proxy.id,
            host: proxy.host,
            port: proxy.port,
            type: proxy.type,
            username: proxy.username,
            password: proxy.password ? this.decrypt(proxy.password) : null,
            isActive: proxy.isActive,
            lastUsed: proxy.lastUsed,
            successCount: proxy.successCount,
            failCount: proxy.failCount,
            createdAt: proxy.createdAt
        }));
    }

    // Видалення проксі
    async deleteProxy(proxyId) {
        const result = this.db.get('proxies')
            .remove({ id: proxyId })
            .write();
        
        if (result.length === 0) {
            throw new Error('Proxy not found');
        }
        
        logger.info(`Proxy deleted: ${proxyId}`);
        return { id: proxyId };
    }

    // Закриття з'єднання з базою даних
    async close() {
        if (this.db) {
            this.db.write();
            logger.info('ProfileManager database connection closed');
        }
    }
}

module.exports = ProfileManager; 