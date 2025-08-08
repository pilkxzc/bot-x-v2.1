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

    // Експорт профілів
    async exportProfiles(filePath) {
        try {
            const profiles = this.getAllProfiles();
            await fs.writeFile(filePath, JSON.stringify(profiles, null, 2));
            console.log(`📤 Exported ${profiles.length} profiles to file`);
            return { exported: profiles.length };
        } catch (error) {
            throw new Error(`Failed to export profiles: ${error.message}`);
        }
    }

    // Імпорт профілів
    async importProfiles(filePath) {
        try {
            const data = await fs.readFile(filePath, 'utf8');
            const profiles = JSON.parse(data);
            
            let imported = 0;
            for (const profileData of profiles) {
                try {
                    // Генеруємо новий ID для імпортованого профілю
                    const profile = {
                        ...profileData,
                        id: this.generateId(),
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    this.profiles.set(profile.id, profile);
                    imported++;
                } catch (error) {
                    console.error(`Failed to import profile: ${profileData.name}`, error.message);
                }
            }
            
            await this.saveProfiles();
            console.log(`📥 Imported ${imported} profiles from file`);
            return { imported, total: profiles.length };
        } catch (error) {
            throw new Error(`Failed to import profiles: ${error.message}`);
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