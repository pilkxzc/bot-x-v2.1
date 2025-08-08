const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs-extra');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class ProfileManager {
    constructor() {
        this.dbPath = process.env.DB_PATH || path.join(__dirname, '../../data/profiles.db');
        this.db = null;
        this.encryptionKey = process.env.ENCRYPTION_KEY || 'default-encryption-key-32-chars';
    }

    async init() {
        try {
            // Створення директорії для бази даних
            await fs.ensureDir(path.dirname(this.dbPath));
            
            this.db = new Database(this.dbPath);
            
            // Створення таблиць
            this.createTables();
            
            logger.info('ProfileManager initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize ProfileManager:', error);
            throw error;
        }
    }

    createTables() {
        // Таблиця профілів
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS profiles (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                type TEXT DEFAULT 'desktop',
                user_agent TEXT,
                fingerprint TEXT,
                proxy_config TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_active BOOLEAN DEFAULT 1
            )
        `);

        // Таблиця cookies
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS cookies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                profile_id TEXT,
                domain TEXT,
                name TEXT,
                value TEXT,
                path TEXT,
                expires DATETIME,
                secure BOOLEAN,
                http_only BOOLEAN,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE
            )
        `);

        // Таблиця localStorage
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS local_storage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                profile_id TEXT,
                domain TEXT,
                key TEXT,
                value TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE
            )
        `);

        // Таблиця сесій
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                profile_id TEXT,
                status TEXT DEFAULT 'active',
                started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                ended_at DATETIME,
                activity_count INTEGER DEFAULT 0,
                FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE
            )
        `);

        // Таблиця проксі
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS proxies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                host TEXT NOT NULL,
                port INTEGER NOT NULL,
                type TEXT DEFAULT 'http',
                username TEXT,
                password TEXT,
                is_active BOOLEAN DEFAULT 1,
                last_used DATETIME,
                success_count INTEGER DEFAULT 0,
                fail_count INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        this.db.exec('PRAGMA foreign_keys = ON');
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
        const fingerprint = JSON.stringify(profileData.fingerprint || {});
        const proxyConfig = profileData.proxy ? JSON.stringify(profileData.proxy) : null;

        const stmt = this.db.prepare(`
            INSERT INTO profiles (id, name, type, user_agent, fingerprint, proxy_config)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        stmt.run(
            profileId,
            profileData.name,
            profileData.type || 'desktop',
            profileData.userAgent,
            fingerprint,
            proxyConfig
        );

        logger.info(`Profile created: ${profileData.name} (${profileId})`);
        return { id: profileId, ...profileData };
    }

    // Отримання всіх профілів
    async getAllProfiles() {
        const stmt = this.db.prepare('SELECT * FROM profiles ORDER BY created_at DESC');
        const rows = stmt.all();
        
        return rows.map(row => ({
            id: row.id,
            name: row.name,
            type: row.type,
            userAgent: row.user_agent,
            fingerprint: row.fingerprint ? JSON.parse(row.fingerprint) : {},
            proxy: row.proxy_config ? JSON.parse(row.proxy_config) : null,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            isActive: row.is_active === 1
        }));
    }

    // Отримання профілю за ID
    async getProfile(profileId) {
        const stmt = this.db.prepare('SELECT * FROM profiles WHERE id = ?');
        const row = stmt.get(profileId);
        
        if (!row) {
            throw new Error('Profile not found');
        }

        return {
            id: row.id,
            name: row.name,
            type: row.type,
            userAgent: row.user_agent,
            fingerprint: row.fingerprint ? JSON.parse(row.fingerprint) : {},
            proxy: row.proxy_config ? JSON.parse(row.proxy_config) : null,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            isActive: row.is_active === 1
        };
    }

    // Оновлення профілю
    async updateProfile(profileId, updateData) {
        const profile = await this.getProfile(profileId);
        
        const updates = [];
        const values = [];
        
        if (updateData.name !== undefined) {
            updates.push('name = ?');
            values.push(updateData.name);
        }
        
        if (updateData.type !== undefined) {
            updates.push('type = ?');
            values.push(updateData.type);
        }
        
        if (updateData.userAgent !== undefined) {
            updates.push('user_agent = ?');
            values.push(updateData.userAgent);
        }
        
        if (updateData.fingerprint !== undefined) {
            updates.push('fingerprint = ?');
            values.push(JSON.stringify(updateData.fingerprint));
        }
        
        if (updateData.proxy !== undefined) {
            updates.push('proxy_config = ?');
            values.push(updateData.proxy ? JSON.stringify(updateData.proxy) : null);
        }
        
        if (updates.length === 0) {
            return profile;
        }
        
        updates.push('updated_at = CURRENT_TIMESTAMP');
        values.push(profileId);
        
        const stmt = this.db.prepare(`
            UPDATE profiles 
            SET ${updates.join(', ')}
            WHERE id = ?
        `);
        
        stmt.run(...values);
        
        logger.info(`Profile updated: ${profileId}`);
        return await this.getProfile(profileId);
    }

    // Видалення профілю
    async deleteProfile(profileId) {
        const stmt = this.db.prepare('DELETE FROM profiles WHERE id = ?');
        const result = stmt.run(profileId);
        
        if (result.changes === 0) {
            throw new Error('Profile not found');
        }
        
        logger.info(`Profile deleted: ${profileId}`);
        return { id: profileId };
    }

    // Збереження cookies
    async saveCookies(profileId, cookies) {
        // Видалення старих cookies
        const deleteStmt = this.db.prepare('DELETE FROM cookies WHERE profile_id = ?');
        deleteStmt.run(profileId);
        
        // Додавання нових cookies
        const insertStmt = this.db.prepare(`
            INSERT INTO cookies (profile_id, domain, name, value, path, expires, secure, http_only)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const transaction = this.db.transaction((cookies) => {
            for (const cookie of cookies) {
                insertStmt.run(
                    profileId,
                    cookie.domain,
                    cookie.name,
                    this.encrypt(cookie.value),
                    cookie.path || '/',
                    cookie.expires ? new Date(cookie.expires).toISOString() : null,
                    cookie.secure ? 1 : 0,
                    cookie.httpOnly ? 1 : 0
                );
            }
        });
        
        transaction(cookies);
        logger.info(`Cookies saved for profile: ${profileId}`);
    }

    // Отримання cookies
    async getCookies(profileId) {
        const stmt = this.db.prepare('SELECT * FROM cookies WHERE profile_id = ?');
        const rows = stmt.all(profileId);
        
        return rows.map(row => ({
            domain: row.domain,
            name: row.name,
            value: this.decrypt(row.value),
            path: row.path,
            expires: row.expires ? new Date(row.expires).getTime() : undefined,
            secure: row.secure === 1,
            httpOnly: row.http_only === 1
        }));
    }

    // Збереження localStorage
    async saveLocalStorage(profileId, domain, data) {
        // Видалення старих даних
        const deleteStmt = this.db.prepare('DELETE FROM local_storage WHERE profile_id = ? AND domain = ?');
        deleteStmt.run(profileId, domain);
        
        // Додавання нових даних
        const insertStmt = this.db.prepare(`
            INSERT INTO local_storage (profile_id, domain, key, value)
            VALUES (?, ?, ?, ?)
        `);
        
        const transaction = this.db.transaction((data) => {
            for (const [key, value] of Object.entries(data)) {
                insertStmt.run(profileId, domain, key, this.encrypt(JSON.stringify(value)));
            }
        });
        
        transaction(data);
        logger.info(`LocalStorage saved for profile: ${profileId}, domain: ${domain}`);
    }

    // Отримання localStorage
    async getLocalStorage(profileId, domain) {
        const stmt = this.db.prepare('SELECT * FROM local_storage WHERE profile_id = ? AND domain = ?');
        const rows = stmt.all(profileId, domain);
        
        const data = {};
        for (const row of rows) {
            data[row.key] = JSON.parse(this.decrypt(row.value));
        }
        
        return data;
    }

    // Створення сесії
    async createSession(profileId) {
        const sessionId = uuidv4();
        
        const stmt = this.db.prepare(`
            INSERT INTO sessions (id, profile_id, status)
            VALUES (?, ?, 'active')
        `);
        
        stmt.run(sessionId, profileId);
        
        logger.info(`Session created: ${sessionId} for profile: ${profileId}`);
        return { id: sessionId, profileId, status: 'active' };
    }

    // Завершення сесії
    async endSession(sessionId) {
        const stmt = this.db.prepare(`
            UPDATE sessions 
            SET status = 'ended', ended_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        const result = stmt.run(sessionId);
        
        if (result.changes === 0) {
            throw new Error('Session not found');
        }
        
        logger.info(`Session ended: ${sessionId}`);
        return { id: sessionId };
    }

    // Отримання активних сесій
    async getActiveSessions() {
        const stmt = this.db.prepare(`
            SELECT s.*, p.name as profile_name 
            FROM sessions s 
            JOIN profiles p ON s.profile_id = p.id 
            WHERE s.status = 'active'
        `);
        
        const rows = stmt.all();
        
        return rows.map(row => ({
            id: row.id,
            profileId: row.profile_id,
            profileName: row.profile_name,
            status: row.status,
            startedAt: row.started_at,
            activityCount: row.activity_count
        }));
    }

    // Додавання проксі
    async addProxy(proxyData) {
        const stmt = this.db.prepare(`
            INSERT INTO proxies (host, port, type, username, password)
            VALUES (?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            proxyData.host,
            proxyData.port,
            proxyData.type || 'http',
            proxyData.username || null,
            proxyData.password ? this.encrypt(proxyData.password) : null
        );
        
        logger.info(`Proxy added: ${proxyData.host}:${proxyData.port}`);
        return { id: result.lastInsertRowid, ...proxyData };
    }

    // Отримання випадкового проксі
    async getRandomProxy() {
        const stmt = this.db.prepare(`
            SELECT * FROM proxies 
            WHERE is_active = 1 
            ORDER BY RANDOM() 
            LIMIT 1
        `);
        
        const row = stmt.get();
        
        if (!row) {
            return null;
        }
        
        return {
            id: row.id,
            host: row.host,
            port: row.port,
            type: row.type,
            username: row.username,
            password: row.password ? this.decrypt(row.password) : null,
            isActive: row.is_active === 1,
            lastUsed: row.last_used,
            successCount: row.success_count,
            failCount: row.fail_count
        };
    }

    // Отримання всіх проксі
    async getAllProxies() {
        const stmt = this.db.prepare('SELECT * FROM proxies ORDER BY created_at DESC');
        const rows = stmt.all();
        
        return rows.map(row => ({
            id: row.id,
            host: row.host,
            port: row.port,
            type: row.type,
            username: row.username,
            password: row.password ? this.decrypt(row.password) : null,
            isActive: row.is_active === 1,
            lastUsed: row.last_used,
            successCount: row.success_count,
            failCount: row.fail_count,
            createdAt: row.created_at
        }));
    }

    // Видалення проксі
    async deleteProxy(proxyId) {
        const stmt = this.db.prepare('DELETE FROM proxies WHERE id = ?');
        const result = stmt.run(proxyId);
        
        if (result.changes === 0) {
            throw new Error('Proxy not found');
        }
        
        logger.info(`Proxy deleted: ${proxyId}`);
        return { id: proxyId };
    }

    // Закриття з'єднання з базою даних
    async close() {
        if (this.db) {
            this.db.close();
            logger.info('ProfileManager database connection closed');
        }
    }
}

module.exports = ProfileManager; 