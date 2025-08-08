const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs-extra');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');
const BrowserManager = require('../browser-manager');

class QuantumProfileManager {
    constructor() {
        this.dbPath = process.env.DB_PATH || path.join(__dirname, '../../data/quantum-profiles.json');
        this.db = null;
        this.encryptionKey = process.env.ENCRYPTION_KEY || 'default-encryption-key-32-chars';
        this.browserManager = new BrowserManager();
        this.quantumProfiles = new Map(); // Активні квантові профілі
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
                quantumProfiles: [],
                profiles: [],
                sessions: [],
                cookies: [],
                localStorage: []
            }).write();
            
            // Ініціалізація BrowserManager
            await this.browserManager.init();
            
            logger.info('QuantumProfileManager initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize QuantumProfileManager:', error);
            throw error;
        }
    }

    // Створення квантового профілю (профіль + браузер разом)
    async createQuantumProfile(profileData) {
        try {
            const quantumId = uuidv4();
            const profileId = uuidv4();
            const browserId = uuidv4();

            // Створення профілю
            const profile = {
                id: profileId,
                name: profileData.name,
                type: profileData.type || 'desktop',
                userAgent: profileData.userAgent,
                platform: profileData.platform || 'windows',
                language: profileData.language || 'uk-UA',
                timezone: profileData.timezone || 'Europe/Kiev',
                fingerprint: profileData.fingerprint || {},
                proxy: profileData.proxy || null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isActive: true
            };

            // Створення браузера з профілем
            const browser = await this.browserManager.createBrowser(profile, {
                headless: profileData.headless !== false,
                proxy: profileData.proxy,
                userDataDir: path.join(this.browserManager.profilesDir, profileId)
            });

            // Створення квантового профілю
            const quantumProfile = {
                id: quantumId,
                profileId: profileId,
                browserId: browserId,
                name: profileData.name,
                type: profile.type,
                status: 'active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                lastUsed: new Date().toISOString(),
                usageCount: 0,
                settings: {
                    autoSave: profileData.autoSave !== false,
                    autoRestore: profileData.autoRestore !== false,
                    sessionTimeout: profileData.sessionTimeout || 3600000 // 1 година
                }
            };

            // Збереження в базу даних
            this.db.get('quantumProfiles').push(quantumProfile).write();
            this.db.get('profiles').push(profile).write();

            // Збереження в пам'ять
            this.quantumProfiles.set(quantumId, {
                ...quantumProfile,
                profile,
                browser,
                isActive: true
            });

            logger.info(`Quantum profile created: ${profileData.name} (${quantumId})`);
            return quantumProfile;

        } catch (error) {
            logger.error('Failed to create quantum profile:', error);
            throw error;
        }
    }

    // Отримання всіх квантових профілів
    async getAllQuantumProfiles() {
        const profiles = this.db.get('quantumProfiles').value();
        return profiles.map(profile => ({
            ...profile,
            isActive: this.quantumProfiles.has(profile.id)
        }));
    }

    // Отримання квантового профілю за ID
    async getQuantumProfile(quantumId) {
        const quantumProfile = this.db.get('quantumProfiles').find({ id: quantumId }).value();
        
        if (!quantumProfile) {
            throw new Error('Quantum profile not found');
        }

        const profile = this.db.get('profiles').find({ id: quantumProfile.profileId }).value();
        const isActive = this.quantumProfiles.has(quantumId);

        return {
            ...quantumProfile,
            profile,
            isActive
        };
    }

    // Активація квантового профілю (запуск браузера)
    async activateQuantumProfile(quantumId) {
        try {
            const quantumProfile = await this.getQuantumProfile(quantumId);
            
            if (this.quantumProfiles.has(quantumId)) {
                logger.info(`Quantum profile ${quantumId} is already active`);
                return this.quantumProfiles.get(quantumId);
            }

            // Створення браузера
            const browser = await this.browserManager.createBrowser(quantumProfile.profile, {
                headless: false,
                proxy: quantumProfile.profile.proxy,
                userDataDir: path.join(this.browserManager.profilesDir, quantumProfile.profileId)
            });

            // Оновлення статусу
            const updatedProfile = {
                ...quantumProfile,
                browser,
                isActive: true,
                lastUsed: new Date().toISOString(),
                usageCount: quantumProfile.usageCount + 1
            };

            this.quantumProfiles.set(quantumId, updatedProfile);

            // Оновлення в базі даних
            this.db.get('quantumProfiles')
                .find({ id: quantumId })
                .assign({
                    status: 'active',
                    lastUsed: updatedProfile.lastUsed,
                    usageCount: updatedProfile.usageCount,
                    updatedAt: new Date().toISOString()
                })
                .write();

            logger.info(`Quantum profile activated: ${quantumProfile.name} (${quantumId})`);
            return updatedProfile;

        } catch (error) {
            logger.error('Failed to activate quantum profile:', error);
            throw error;
        }
    }

    // Деактивація квантового профілю (закриття браузера)
    async deactivateQuantumProfile(quantumId) {
        try {
            const quantumProfile = this.quantumProfiles.get(quantumId);
            
            if (!quantumProfile) {
                logger.info(`Quantum profile ${quantumId} is not active`);
                return;
            }

            // Закриття браузера
            if (quantumProfile.browser) {
                await this.browserManager.closeBrowser(quantumProfile.browserId);
            }

            // Видалення з пам'яті
            this.quantumProfiles.delete(quantumId);

            // Оновлення в базі даних
            this.db.get('quantumProfiles')
                .find({ id: quantumId })
                .assign({
                    status: 'inactive',
                    updatedAt: new Date().toISOString()
                })
                .write();

            logger.info(`Quantum profile deactivated: ${quantumProfile.name} (${quantumId})`);

        } catch (error) {
            logger.error('Failed to deactivate quantum profile:', error);
            throw error;
        }
    }

    // Використання квантового профілю для дії
    async useQuantumProfile(quantumId, action, params = {}) {
        try {
            let quantumProfile = this.quantumProfiles.get(quantumId);
            
            // Якщо профіль не активний, активуємо його
            if (!quantumProfile) {
                quantumProfile = await this.activateQuantumProfile(quantumId);
            }

            // Виконання дії через браузер
            const result = await this.browserManager.performTwitterAction(
                quantumProfile.browserId,
                action,
                params
            );

            // Оновлення статистики використання
            quantumProfile.lastUsed = new Date().toISOString();
            quantumProfile.usageCount++;

            this.quantumProfiles.set(quantumId, quantumProfile);

            // Оновлення в базі даних
            this.db.get('quantumProfiles')
                .find({ id: quantumId })
                .assign({
                    lastUsed: quantumProfile.lastUsed,
                    usageCount: quantumProfile.usageCount,
                    updatedAt: new Date().toISOString()
                })
                .write();

            return result;

        } catch (error) {
            logger.error('Failed to use quantum profile:', error);
            throw error;
        }
    }

    // Отримання сторінки квантового профілю
    async getQuantumProfilePage(quantumId) {
        const quantumProfile = this.quantumProfiles.get(quantumId);
        
        if (!quantumProfile) {
            throw new Error('Quantum profile is not active');
        }

        return quantumProfile.browser;
    }

    // Оновлення квантового профілю
    async updateQuantumProfile(quantumId, updateData) {
        try {
            const quantumProfile = await this.getQuantumProfile(quantumId);
            
            // Оновлення профілю
            if (updateData.profile) {
                this.db.get('profiles')
                    .find({ id: quantumProfile.profileId })
                    .assign({
                        ...updateData.profile,
                        updatedAt: new Date().toISOString()
                    })
                    .write();
            }

            // Оновлення квантового профілю
            this.db.get('quantumProfiles')
                .find({ id: quantumId })
                .assign({
                    ...updateData,
                    updatedAt: new Date().toISOString()
                })
                .write();

            // Оновлення в пам'яті якщо активний
            if (this.quantumProfiles.has(quantumId)) {
                const activeProfile = this.quantumProfiles.get(quantumId);
                this.quantumProfiles.set(quantumId, {
                    ...activeProfile,
                    ...updateData,
                    updatedAt: new Date().toISOString()
                });
            }

            logger.info(`Quantum profile updated: ${quantumProfile.name} (${quantumId})`);

        } catch (error) {
            logger.error('Failed to update quantum profile:', error);
            throw error;
        }
    }

    // Видалення квантового профілю
    async deleteQuantumProfile(quantumId) {
        try {
            const quantumProfile = await this.getQuantumProfile(quantumId);
            
            // Деактивація якщо активний
            if (this.quantumProfiles.has(quantumId)) {
                await this.deactivateQuantumProfile(quantumId);
            }

            // Видалення з бази даних
            this.db.get('quantumProfiles').remove({ id: quantumId }).write();
            this.db.get('profiles').remove({ id: quantumProfile.profileId }).write();

            // Видалення файлів профілю
            const profileDir = path.join(this.browserManager.profilesDir, quantumProfile.profileId);
            if (await fs.pathExists(profileDir)) {
                await fs.remove(profileDir);
            }

            logger.info(`Quantum profile deleted: ${quantumProfile.name} (${quantumId})`);

        } catch (error) {
            logger.error('Failed to delete quantum profile:', error);
            throw error;
        }
    }

    // Отримання статистики квантових профілів
    async getQuantumProfilesStats() {
        const profiles = await this.getAllQuantumProfiles();
        
        return {
            total: profiles.length,
            active: profiles.filter(p => p.isActive).length,
            inactive: profiles.filter(p => !p.isActive).length,
            totalUsage: profiles.reduce((sum, p) => sum + p.usageCount, 0),
            averageUsage: profiles.length > 0 ? profiles.reduce((sum, p) => sum + p.usageCount, 0) / profiles.length : 0
        };
    }

    // Масове створення квантових профілів
    async createBulkQuantumProfiles(profilesData) {
        const results = [];
        
        for (const profileData of profilesData) {
            try {
                const quantumProfile = await this.createQuantumProfile(profileData);
                results.push({
                    success: true,
                    profile: quantumProfile
                });
            } catch (error) {
                results.push({
                    success: false,
                    error: error.message,
                    data: profileData
                });
            }
        }

        return results;
    }

    // Закриття всіх активних квантових профілів
    async closeAllQuantumProfiles() {
        const activeProfiles = Array.from(this.quantumProfiles.keys());
        
        for (const quantumId of activeProfiles) {
            try {
                await this.deactivateQuantumProfile(quantumId);
            } catch (error) {
                logger.error(`Failed to close quantum profile ${quantumId}:`, error);
            }
        }

        logger.info(`Closed ${activeProfiles.length} quantum profiles`);
    }

    // Закриття менеджера
    async close() {
        await this.closeAllQuantumProfiles();
        this.quantumProfiles.clear();
        logger.info('QuantumProfileManager closed');
    }
}

module.exports = QuantumProfileManager; 