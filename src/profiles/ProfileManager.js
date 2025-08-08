const sqlite3 = require('sqlite3').verbose();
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
            
            this.db = new sqlite3.Database(this.dbPath);
            
            // Створення таблиць
            await this.createTables();
            
            logger.info('ProfileManager initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize ProfileManager:', error);
            throw error;
        }
    }

    async createTables() {
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                // Таблиця профілів
                this.db.run(`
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
                this.db.run(`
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
                this.db.run(`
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
                this.db.run(`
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
                this.db.run(`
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

                this.db.run('PRAGMA foreign_keys = ON', (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });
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
        const encrypted = textParts.join(':');
        const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }

    // Створення нового профілю
    async createProfile(profileData) {
        const profileId = uuidv4();
        const fingerprint = JSON.stringify(profileData.fingerprint || {});
        const proxyConfig = profileData.proxy ? JSON.stringify(profileData.proxy) : null;

        return new Promise((resolve, reject) => {
            const stmt = this.db.prepare(`
                INSERT INTO profiles (id, name, type, user_agent, fingerprint, proxy_config)
                VALUES (?, ?, ?, ?, ?, ?)
            `);

            stmt.run([
                profileId,
                profileData.name,
                profileData.type || 'desktop',
                profileData.userAgent,
                this.encrypt(fingerprint),
                proxyConfig ? this.encrypt(proxyConfig) : null
            ], function(err) {
                if (err) {
                    logger.error('Failed to create profile:', err);
                    reject(err);
                } else {
                    logger.profile(profileId, 'created');
                    resolve({ id: profileId, ...profileData });
                }
            });

            stmt.finalize();
        });
    }

    // Отримання всіх профілів
    async getAllProfiles() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM profiles WHERE is_active = 1 ORDER BY created_at DESC', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const profiles = rows.map(row => ({
                        id: row.id,
                        name: row.name,
                        type: row.type,
                        userAgent: row.user_agent,
                        fingerprint: row.fingerprint ? JSON.parse(this.decrypt(row.fingerprint)) : {},
                        proxy: row.proxy_config ? JSON.parse(this.decrypt(row.proxy_config)) : null,
                        createdAt: row.created_at,
                        updatedAt: row.updated_at,
                        isActive: row.is_active
                    }));
                    resolve(profiles);
                }
            });
        });
    }

    // Отримання профілю за ID
    async getProfile(profileId) {
        return new Promise((resolve, reject) => {
            this.db.get('SELECT * FROM profiles WHERE id = ? AND is_active = 1', [profileId], (err, row) => {
                if (err) {
                    reject(err);
                } else if (!row) {
                    resolve(null);
                } else {
                    resolve({
                        id: row.id,
                        name: row.name,
                        type: row.type,
                        userAgent: row.user_agent,
                        fingerprint: row.fingerprint ? JSON.parse(this.decrypt(row.fingerprint)) : {},
                        proxy: row.proxy_config ? JSON.parse(this.decrypt(row.proxy_config)) : null,
                        createdAt: row.created_at,
                        updatedAt: row.updated_at,
                        isActive: row.is_active
                    });
                }
            });
        });
    }

    // Оновлення профілю
    async updateProfile(profileId, updateData) {
        const updates = [];
        const values = [];

        if (updateData.name) {
            updates.push('name = ?');
            values.push(updateData.name);
        }

        if (updateData.type) {
            updates.push('type = ?');
            values.push(updateData.type);
        }

        if (updateData.userAgent) {
            updates.push('user_agent = ?');
            values.push(updateData.userAgent);
        }

        if (updateData.fingerprint) {
            updates.push('fingerprint = ?');
            values.push(this.encrypt(JSON.stringify(updateData.fingerprint)));
        }

        if (updateData.proxy) {
            updates.push('proxy_config = ?');
            values.push(this.encrypt(JSON.stringify(updateData.proxy)));
        }

        updates.push('updated_at = CURRENT_TIMESTAMP');
        values.push(profileId);

        return new Promise((resolve, reject) => {
            const query = `UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`;
            this.db.run(query, values, function(err) {
                if (err) {
                    logger.error('Failed to update profile:', err);
                    reject(err);
                } else {
                    logger.profile(profileId, 'updated');
                    resolve({ id: profileId, ...updateData });
                }
            });
        });
    }

    // Видалення профілю
    async deleteProfile(profileId) {
        return new Promise((resolve, reject) => {
            this.db.run('UPDATE profiles SET is_active = 0 WHERE id = ?', [profileId], function(err) {
                if (err) {
                    logger.error('Failed to delete profile:', err);
                    reject(err);
                } else {
                    logger.profile(profileId, 'deleted');
                    resolve({ id: profileId });
                }
            });
        });
    }

    // Збереження cookies
    async saveCookies(profileId, cookies) {
        return new Promise((resolve, reject) => {
            // Спочатку видаляємо старі cookies для цього профілю
            this.db.run('DELETE FROM cookies WHERE profile_id = ?', [profileId], (err) => {
                if (err) {
                    reject(err);
                    return;
                }

                // Додаємо нові cookies
                const stmt = this.db.prepare(`
                    INSERT INTO cookies (profile_id, domain, name, value, path, expires, secure, http_only)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `);

                cookies.forEach(cookie => {
                    stmt.run([
                        profileId,
                        cookie.domain,
                        cookie.name,
                        this.encrypt(cookie.value),
                        cookie.path,
                        cookie.expires,
                        cookie.secure ? 1 : 0,
                        cookie.httpOnly ? 1 : 0
                    ]);
                });

                stmt.finalize((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        logger.profile(profileId, `saved ${cookies.length} cookies`);
                        resolve();
                    }
                });
            });
        });
    }

    // Отримання cookies
    async getCookies(profileId) {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM cookies WHERE profile_id = ?', [profileId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const cookies = rows.map(row => ({
                        domain: row.domain,
                        name: row.name,
                        value: this.decrypt(row.value),
                        path: row.path,
                        expires: row.expires,
                        secure: row.secure === 1,
                        httpOnly: row.http_only === 1
                    }));
                    resolve(cookies);
                }
            });
        });
    }

    // Збереження localStorage
    async saveLocalStorage(profileId, domain, data) {
        return new Promise((resolve, reject) => {
            // Видаляємо старі дані для цього домену
            this.db.run('DELETE FROM local_storage WHERE profile_id = ? AND domain = ?', [profileId, domain], (err) => {
                if (err) {
                    reject(err);
                    return;
                }

                // Додаємо нові дані
                const stmt = this.db.prepare(`
                    INSERT INTO local_storage (profile_id, domain, key, value)
                    VALUES (?, ?, ?, ?)
                `);

                Object.entries(data).forEach(([key, value]) => {
                    stmt.run([
                        profileId,
                        domain,
                        key,
                        this.encrypt(JSON.stringify(value))
                    ]);
                });

                stmt.finalize((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        logger.profile(profileId, `saved localStorage for ${domain}`);
                        resolve();
                    }
                });
            });
        });
    }

    // Отримання localStorage
    async getLocalStorage(profileId, domain) {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM local_storage WHERE profile_id = ? AND domain = ?', [profileId, domain], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const data = {};
                    rows.forEach(row => {
                        data[row.key] = JSON.parse(this.decrypt(row.value));
                    });
                    resolve(data);
                }
            });
        });
    }

    // Створення сесії
    async createSession(profileId) {
        const sessionId = uuidv4();
        return new Promise((resolve, reject) => {
            this.db.run('INSERT INTO sessions (id, profile_id) VALUES (?, ?)', [sessionId, profileId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    logger.profile(profileId, `session created: ${sessionId}`);
                    resolve(sessionId);
                }
            });
        });
    }

    // Завершення сесії
    async endSession(sessionId) {
        return new Promise((resolve, reject) => {
            this.db.run('UPDATE sessions SET ended_at = CURRENT_TIMESTAMP, status = "ended" WHERE id = ?', [sessionId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    logger.profile(sessionId, 'session ended');
                    resolve();
                }
            });
        });
    }

    // Отримання активних сесій
    async getActiveSessions() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM sessions WHERE status = "active"', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Додавання проксі
    async addProxy(proxyData) {
        return new Promise((resolve, reject) => {
            this.db.run(`
                INSERT INTO proxies (host, port, type, username, password)
                VALUES (?, ?, ?, ?, ?)
            `, [
                proxyData.host,
                proxyData.port,
                proxyData.type || 'http',
                proxyData.username || null,
                proxyData.password ? this.encrypt(proxyData.password) : null
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, ...proxyData });
                }
            });
        });
    }

    // Отримання випадкового проксі
    async getRandomProxy() {
        return new Promise((resolve, reject) => {
            this.db.get(`
                SELECT * FROM proxies 
                WHERE is_active = 1 
                ORDER BY RANDOM() 
                LIMIT 1
            `, (err, row) => {
                if (err) {
                    reject(err);
                } else if (!row) {
                    resolve(null);
                } else {
                    resolve({
                        id: row.id,
                        host: row.host,
                        port: row.port,
                        type: row.type,
                        username: row.username,
                        password: row.password ? this.decrypt(row.password) : null
                    });
                }
            });
        });
    }

    // Отримання всіх проксі
    async getAllProxies() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM proxies ORDER BY created_at DESC', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const proxies = rows.map(row => ({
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
                    resolve(proxies);
                }
            });
        });
    }

    // Видалення проксі
    async deleteProxy(proxyId) {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM proxies WHERE id = ?', [proxyId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: proxyId });
                }
            });
        });
    }

    // Закриття з'єднання з базою даних
    async close() {
        return new Promise((resolve) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        logger.error('Error closing database:', err);
                    } else {
                        logger.info('Database connection closed');
                    }
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }
}

module.exports = ProfileManager; 