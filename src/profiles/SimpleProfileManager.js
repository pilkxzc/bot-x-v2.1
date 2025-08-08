const fs = require('fs-extra');
const path = require('path');

class SimpleProfileManager {
    constructor() {
        this.profiles = new Map();
        this.profilesFile = path.join(__dirname, '../../data/simple-profiles.json');
        this.init();
    }

    async init() {
        try {
            await fs.ensureDir(path.dirname(this.profilesFile));
            await this.loadProfiles();
            console.log('✅ SimpleProfileManager initialized');
        } catch (error) {
            console.error('❌ SimpleProfileManager init error:', error);
        }
    }

    // Генерація унікального ID
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    // Завантаження профілів з файлу
    async loadProfiles() {
        try {
            if (await fs.pathExists(this.profilesFile)) {
                const data = await fs.readFile(this.profilesFile, 'utf8');
                const profiles = JSON.parse(data);
                profiles.forEach(profile => {
                    this.profiles.set(profile.id, profile);
                });
            }
        } catch (error) {
            console.error('Error loading profiles:', error);
        }
    }

    // Збереження профілів в файл
    async saveProfiles() {
        try {
            const profilesArray = Array.from(this.profiles.values());
            await fs.writeFile(this.profilesFile, JSON.stringify(profilesArray, null, 2));
        } catch (error) {
            console.error('Error saving profiles:', error);
        }
    }

    // Створення профілю
    async createProfile(profileData) {
        const profile = {
            id: this.generateId(),
            name: profileData.name,
            type: profileData.type || 'desktop',
            userAgent: profileData.userAgent || null,
            platform: profileData.platform || 'windows',
            language: profileData.language || 'en-US',
            timezone: profileData.timezone || 'America/New_York',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true
        };

        this.profiles.set(profile.id, profile);
        await this.saveProfiles();
        
        console.log(`👤 Profile created: ${profile.name} (${profile.type})`);
        return profile;
    }

    // Отримання профілю за ID
    getProfile(profileId) {
        return this.profiles.get(profileId);
    }

    // Отримання всіх профілів
    getAllProfiles() {
        return Array.from(this.profiles.values());
    }

    // Отримання активних профілів
    getActiveProfiles() {
        return Array.from(this.profiles.values()).filter(profile => profile.isActive);
    }

    // Оновлення профілю
    async updateProfile(profileId, updates) {
        const profile = this.getProfile(profileId);
        if (!profile) {
            throw new Error('Profile not found');
        }

        Object.assign(profile, updates);
        profile.updatedAt = new Date().toISOString();
        
        await this.saveProfiles();
        console.log(`🔄 Profile updated: ${profile.name}`);
        return profile;
    }

    // Видалення профілю
    async deleteProfile(profileId) {
        const profile = this.getProfile(profileId);
        if (!profile) {
            throw new Error('Profile not found');
        }

        this.profiles.delete(profileId);
        await this.saveProfiles();
        
        console.log(`🗑️ Profile deleted: ${profile.name}`);
        return { id: profileId };
    }

    // Отримання профілів за типом
    getProfilesByType(type) {
        return Array.from(this.profiles.values()).filter(profile => profile.type === type);
    }

    // Отримання профілів за платформою
    getProfilesByPlatform(platform) {
        return Array.from(this.profiles.values()).filter(profile => profile.platform === platform);
    }

    // Отримання статистики профілів
    getStats() {
        const profiles = this.getAllProfiles();
        const stats = {
            total: profiles.length,
            active: profiles.filter(p => p.isActive).length,
            inactive: profiles.filter(p => !p.isActive).length,
            byType: {},
            byPlatform: {}
        };

        // Статистика за типом
        profiles.forEach(profile => {
            stats.byType[profile.type] = (stats.byType[profile.type] || 0) + 1;
        });

        // Статистика за платформою
        profiles.forEach(profile => {
            stats.byPlatform[profile.platform] = (stats.byPlatform[profile.platform] || 0) + 1;
        });

        return stats;
    }

    // Дуплікація профілю
    async duplicateProfile(profileId, newName) {
        const originalProfile = this.getProfile(profileId);
        if (!originalProfile) {
            throw new Error('Profile not found');
        }

        const duplicatedProfile = {
            ...originalProfile,
            id: this.generateId(),
            name: newName || `${originalProfile.name} (Copy)`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.profiles.set(duplicatedProfile.id, duplicatedProfile);
        await this.saveProfiles();
        
        console.log(`📋 Profile duplicated: ${duplicatedProfile.name}`);
        return duplicatedProfile;
    }

    /**
     * Масове створення профілів
     * @param {Array} profileDataArray - Масив об'єктів з даними профілів
     * @returns {Object} Результати створення
     */
    async createMultipleProfiles(profileDataArray) {
        try {
            const createdProfiles = [];
            const errors = [];

            for (let i = 0; i < profileDataArray.length; i++) {
                try {
                    const profileData = profileDataArray[i];
                    const profile = await this.createProfile(profileData);
                    createdProfiles.push(profile);
                    console.log(`✅ Створено профіль ${i + 1}: ${profile.name}`);
                } catch (error) {
                    errors.push(`Профіль ${i + 1}: ${error.message}`);
                    console.error(`❌ Помилка створення профілю ${i + 1}: ${error.message}`);
                }
            }

            return {
                success: true,
                created: createdProfiles,
                total: profileDataArray.length,
                successful: createdProfiles.length,
                failed: errors.length,
                errors: errors
            };
        } catch (error) {
            console.error('❌ Помилка масового створення профілів:', error);
            throw error;
        }
    }

    /**
     * Створення профілів з шаблону
     * @param {Object} template - Шаблон профілю
     * @param {number} count - Кількість профілів для створення
     * @param {string} prefix - Префікс для назв
     * @returns {Object} Результати створення
     */
    async createProfilesFromTemplate(template, count, prefix = 'Profile') {
        try {
            const profilesToCreate = [];

            for (let i = 1; i <= count; i++) {
                const profileData = {
                    ...template,
                    name: `${prefix} ${i}`,
                    id: this.generateId()
                };
                profilesToCreate.push(profileData);
            }

            return await this.createMultipleProfiles(profilesToCreate);
        } catch (error) {
            console.error('❌ Помилка створення профілів з шаблону:', error);
            throw error;
        }
    }

    /**
     * Створення профілів з різними User-Agent
     * @param {Array} userAgents - Масив User-Agent рядків
     * @param {string} prefix - Префікс для назв
     * @param {Object} baseConfig - Базова конфігурація
     * @returns {Object} Результати створення
     */
    async createProfilesWithUserAgents(userAgents, prefix = 'Profile', baseConfig = {}) {
        try {
            const profilesToCreate = userAgents.map((userAgent, index) => ({
                name: `${prefix} ${index + 1}`,
                type: baseConfig.type || 'desktop',
                userAgent: userAgent,
                viewport: baseConfig.viewport || { width: 1920, height: 1080 },
                locale: baseConfig.locale || 'en-US',
                timezone: baseConfig.timezone || 'America/New_York',
                ...baseConfig
            }));

            return await this.createMultipleProfiles(profilesToCreate);
        } catch (error) {
            console.error('❌ Помилка створення профілів з User-Agent:', error);
            throw error;
        }
    }

    /**
     * Створення профілів для різних країн
     * @param {Array} countries - Масив об'єктів країн
     * @param {string} prefix - Префікс для назв
     * @returns {Object} Результати створення
     */
    async createCountryProfiles(countries, prefix = 'Country') {
        try {
            const profilesToCreate = countries.map((country, index) => ({
                name: `${prefix} ${country.name}`,
                type: 'desktop',
                userAgent: country.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                viewport: country.viewport || { width: 1920, height: 1080 },
                locale: country.locale || 'en-US',
                timezone: country.timezone || 'America/New_York',
                country: country.name,
                language: country.language || 'en'
            }));

            return await this.createMultipleProfiles(profilesToCreate);
        } catch (error) {
            console.error('❌ Помилка створення профілів країн:', error);
            throw error;
        }
    }

    /**
     * Створення профілів з різними розмірами екрану
     * @param {Array} viewports - Масив розмірів екрану
     * @param {string} prefix - Префікс для назв
     * @param {Object} baseConfig - Базова конфігурація
     * @returns {Object} Результати створення
     */
    async createViewportProfiles(viewports, prefix = 'Viewport', baseConfig = {}) {
        try {
            const profilesToCreate = viewports.map((viewport, index) => ({
                name: `${prefix} ${viewport.width}x${viewport.height}`,
                type: baseConfig.type || 'desktop',
                userAgent: baseConfig.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                viewport: viewport,
                locale: baseConfig.locale || 'en-US',
                timezone: baseConfig.timezone || 'America/New_York',
                ...baseConfig
            }));

            return await this.createMultipleProfiles(profilesToCreate);
        } catch (error) {
            console.error('❌ Помилка створення профілів з розмірами екрану:', error);
            throw error;
        }
    }

    /**
     * Створення профілів з тексту
     * @param {string} profileText - Текст з профілями (JSON або CSV)
     * @param {string} format - Формат (json, csv)
     * @returns {Object} Результати створення
     */
    async createProfilesFromText(profileText, format = 'json') {
        try {
            let profilesData = [];

            switch (format.toLowerCase()) {
                case 'json':
                    try {
                        profilesData = JSON.parse(profileText);
                        if (!Array.isArray(profilesData)) {
                            profilesData = [profilesData];
                        }
                    } catch (error) {
                        throw new Error('Неправильний JSON формат');
                    }
                    break;

                case 'csv':
                    const lines = profileText.trim().split('\n');
                    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
                    
                    for (let i = 1; i < lines.length; i++) {
                        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                        const profile = {};
                        
                        headers.forEach((header, index) => {
                            profile[header] = values[index] || '';
                        });
                        
                        // Конвертуємо viewport якщо є
                        if (profile.viewport) {
                            try {
                                profile.viewport = JSON.parse(profile.viewport);
                            } catch (e) {
                                // Якщо не JSON, спробуємо парсити як "widthxheight"
                                const match = profile.viewport.match(/(\d+)x(\d+)/);
                                if (match) {
                                    profile.viewport = { width: parseInt(match[1]), height: parseInt(match[2]) };
                                }
                            }
                        }
                        
                        profilesData.push(profile);
                    }
                    break;

                default:
                    throw new Error(`Непідтримуваний формат: ${format}`);
            }

            return await this.createMultipleProfiles(profilesData);
        } catch (error) {
            console.error('❌ Помилка створення профілів з тексту:', error);
            throw error;
        }
    }

    /**
     * Створення профілів з файлу
     * @param {string} filePath - Шлях до файлу
     * @param {string} format - Формат файлу (json, csv)
     * @returns {Object} Результати створення
     */
    async createProfilesFromFile(filePath, format = 'json') {
        try {
            const fs = require('fs-extra');
            const profileText = await fs.readFile(filePath, 'utf8');
            return await this.createProfilesFromText(profileText, format);
        } catch (error) {
            console.error('❌ Помилка читання файлу профілів:', error);
            throw error;
        }
    }

    /**
     * Експорт профілів в файл
     * @param {string} filePath - Шлях до файлу
     * @param {string} format - Формат експорту (json, csv)
     * @returns {boolean} Успішність експорту
     */
    async exportProfiles(filePath, format = 'json') {
        try {
            const fs = require('fs-extra');
            const profiles = this.getAllProfiles();
            let content = '';

            switch (format.toLowerCase()) {
                case 'json':
                    content = JSON.stringify(profiles, null, 2);
                    break;

                case 'csv':
                    content = 'id,name,type,userAgent,viewport,locale,timezone,createdAt\n';
                    content += profiles.map(profile => 
                        `"${profile.id}","${profile.name}","${profile.type}","${profile.userAgent || ''}","${JSON.stringify(profile.viewport || {})}","${profile.locale || ''}","${profile.timezone || ''}","${profile.createdAt}"`
                    ).join('\n');
                    break;

                default:
                    throw new Error(`Непідтримуваний формат: ${format}`);
            }

            await fs.writeFile(filePath, content, 'utf8');
            console.log(`✅ Експортовано ${profiles.length} профілів в ${filePath}`);
            return true;
        } catch (error) {
            console.error('❌ Помилка експорту профілів:', error);
            throw error;
        }
    }

    /**
     * Масове видалення профілів
     * @param {Array} profileIds - Масив ID профілів для видалення
     * @returns {Object} Результати видалення
     */
    async deleteMultipleProfiles(profileIds) {
        try {
            const deleted = [];
            const errors = [];

            for (const profileId of profileIds) {
                try {
                    await this.deleteProfile(profileId);
                    deleted.push(profileId);
                    console.log(`✅ Видалено профіль: ${profileId}`);
                } catch (error) {
                    errors.push(`${profileId}: ${error.message}`);
                    console.error(`❌ Помилка видалення профілю ${profileId}: ${error.message}`);
                }
            }

            return {
                total: profileIds.length,
                deleted: deleted.length,
                failed: errors.length,
                errors: errors
            };
        } catch (error) {
            console.error('❌ Помилка масового видалення профілів:', error);
            throw error;
        }
    }

    /**
     * Клонування профілю
     * @param {string} profileId - ID профілю для клонування
     * @param {string} newName - Нова назва для клону
     * @returns {Object} Клонований профіль
     */
    async cloneProfile(profileId, newName) {
        try {
            const originalProfile = this.getProfile(profileId);
            if (!originalProfile) {
                throw new Error('Профіль не знайдено');
            }

            const clonedProfile = {
                ...originalProfile,
                id: this.generateId(),
                name: newName,
                createdAt: new Date().toISOString()
            };

            delete clonedProfile.id; // Видаляємо старий ID
            const newProfile = await this.createProfile(clonedProfile);
            
            console.log(`✅ Клоновано профіль: ${originalProfile.name} -> ${newName}`);
            return newProfile;
        } catch (error) {
            console.error('❌ Помилка клонування профілю:', error);
            throw error;
        }
    }

    // Отримання рекомендацій
    getRecommendations() {
        const stats = this.getStats();
        const recommendations = [];

        if (stats.total === 0) {
            recommendations.push('No profiles created. Create your first profile to get started.');
        }

        if (stats.byType.desktop && !stats.byType.mobile) {
            recommendations.push('Consider creating mobile profiles for better diversity.');
        }

        if (stats.byPlatform.windows && !stats.byPlatform.macos && !stats.byPlatform.linux) {
            recommendations.push('Consider creating profiles for different platforms (macOS, Linux).');
        }

        if (stats.inactive > stats.active) {
            recommendations.push('Many profiles are inactive. Consider activating them or cleaning up.');
        }

        return recommendations;
    }
}

module.exports = SimpleProfileManager; 