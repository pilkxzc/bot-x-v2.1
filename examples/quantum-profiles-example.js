const QuantumProfileManager = require('../src/profiles/QuantumProfileManager');
const logger = require('../src/utils/logger');

async function quantumProfilesExample() {
    const quantumManager = new QuantumProfileManager();
    
    try {
        // Ініціалізація менеджера
        await quantumManager.init();
        console.log('✅ Quantum Profile Manager initialized');

        // 1. Створення квантового профілю
        console.log('\n🔧 Creating quantum profile...');
        const quantumProfile = await quantumManager.createQuantumProfile({
            name: 'My Quantum Profile',
            type: 'desktop',
            platform: 'windows',
            language: 'uk-UA',
            timezone: 'Europe/Kiev',
            headless: false,
            autoSave: true,
            autoRestore: true
        });
        
        console.log('✅ Quantum profile created:', quantumProfile.name);

        // 2. Отримання всіх квантових профілів
        console.log('\n📋 Getting all quantum profiles...');
        const allProfiles = await quantumManager.getAllQuantumProfiles();
        console.log(`✅ Found ${allProfiles.length} quantum profiles`);

        // 3. Отримання статистики
        console.log('\n📊 Getting statistics...');
        const stats = await quantumManager.getQuantumProfilesStats();
        console.log('✅ Statistics:', stats);

        // 4. Активація квантового профілю
        console.log('\n🚀 Activating quantum profile...');
        const activatedProfile = await quantumManager.activateQuantumProfile(quantumProfile.id);
        console.log('✅ Quantum profile activated:', activatedProfile.name);

        // 5. Використання квантового профілю для дії
        console.log('\n🎯 Using quantum profile for action...');
        try {
            const result = await quantumManager.useQuantumProfile(
                quantumProfile.id,
                'navigate',
                { url: 'https://twitter.com' }
            );
            console.log('✅ Action executed successfully');
        } catch (error) {
            console.log('⚠️ Action failed (expected for demo):', error.message);
        }

        // 6. Отримання детальної інформації про профіль
        console.log('\n🔍 Getting detailed profile info...');
        const detailedProfile = await quantumManager.getQuantumProfile(quantumProfile.id);
        console.log('✅ Profile details:', {
            id: detailedProfile.id,
            name: detailedProfile.name,
            type: detailedProfile.type,
            status: detailedProfile.status,
            isActive: detailedProfile.isActive,
            usageCount: detailedProfile.usageCount
        });

        // 7. Оновлення квантового профілю
        console.log('\n✏️ Updating quantum profile...');
        await quantumManager.updateQuantumProfile(quantumProfile.id, {
            settings: {
                autoSave: false,
                sessionTimeout: 7200000 // 2 години
            }
        });
        console.log('✅ Quantum profile updated');

        // 8. Масове створення квантових профілів
        console.log('\n📦 Creating bulk quantum profiles...');
        const bulkProfiles = [
            { name: 'Quantum Profile 1', type: 'desktop' },
            { name: 'Quantum Profile 2', type: 'mobile' },
            { name: 'Quantum Profile 3', type: 'desktop' }
        ];
        
        const bulkResults = await quantumManager.createBulkQuantumProfiles(bulkProfiles);
        const successCount = bulkResults.filter(r => r.success).length;
        console.log(`✅ Created ${successCount} bulk quantum profiles`);

        // 9. Отримання активних профілів
        console.log('\n🟢 Getting active profiles...');
        const activeProfiles = await quantumManager.getAllQuantumProfiles();
        const activeCount = activeProfiles.filter(p => p.isActive).length;
        console.log(`✅ Found ${activeCount} active quantum profiles`);

        // 10. Деактивація квантового профілю
        console.log('\n⏸️ Deactivating quantum profile...');
        await quantumManager.deactivateQuantumProfile(quantumProfile.id);
        console.log('✅ Quantum profile deactivated');

        // 11. Експорт квантового профілю
        console.log('\n📤 Exporting quantum profile...');
        const exportData = {
            quantumProfile: {
                id: detailedProfile.id,
                name: detailedProfile.name,
                type: detailedProfile.type,
                settings: detailedProfile.settings,
                createdAt: detailedProfile.createdAt
            },
            profile: detailedProfile.profile,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        console.log('✅ Export data prepared');

        // 12. Видалення квантового профілю
        console.log('\n🗑️ Deleting quantum profile...');
        await quantumManager.deleteQuantumProfile(quantumProfile.id);
        console.log('✅ Quantum profile deleted');

        // 13. Закриття всіх активних профілів
        console.log('\n🔒 Closing all quantum profiles...');
        await quantumManager.closeAllQuantumProfiles();
        console.log('✅ All quantum profiles closed');

        console.log('\n🎉 Quantum profiles example completed successfully!');

    } catch (error) {
        console.error('❌ Error in quantum profiles example:', error);
        logger.error('Quantum profiles example failed:', error);
    } finally {
        // Закриття менеджера
        await quantumManager.close();
        console.log('🔚 Quantum Profile Manager closed');
    }
}

// Приклад використання з проксі
async function quantumProfilesWithProxyExample() {
    const quantumManager = new QuantumProfileManager();
    
    try {
        await quantumManager.init();
        console.log('✅ Quantum Profile Manager with proxy initialized');

        // Створення квантового профілю з проксі
        const quantumProfile = await quantumManager.createQuantumProfile({
            name: 'Quantum Profile with Proxy',
            type: 'desktop',
            proxy: {
                host: 'proxy.example.com',
                port: 8080,
                type: 'http',
                username: 'user',
                password: 'pass'
            },
            headless: true
        });

        console.log('✅ Quantum profile with proxy created:', quantumProfile.name);

        // Активація профілю
        await quantumManager.activateQuantumProfile(quantumProfile.id);
        console.log('✅ Quantum profile with proxy activated');

        // Використання профілю
        try {
            await quantumManager.useQuantumProfile(
                quantumProfile.id,
                'navigate',
                { url: 'https://httpbin.org/ip' }
            );
            console.log('✅ Navigation with proxy successful');
        } catch (error) {
            console.log('⚠️ Navigation failed (expected for demo):', error.message);
        }

        // Очищення
        await quantumManager.deactivateQuantumProfile(quantumProfile.id);
        await quantumManager.deleteQuantumProfile(quantumProfile.id);
        await quantumManager.close();

        console.log('✅ Quantum profile with proxy example completed');

    } catch (error) {
        console.error('❌ Error in proxy example:', error);
    }
}

// Приклад роботи з Twitter через квантові профілі
async function quantumProfilesTwitterExample() {
    const quantumManager = new QuantumProfileManager();
    
    try {
        await quantumManager.init();
        console.log('✅ Quantum Profile Manager for Twitter initialized');

        // Створення квантового профілю для Twitter
        const twitterProfile = await quantumManager.createQuantumProfile({
            name: 'Twitter Quantum Profile',
            type: 'desktop',
            platform: 'windows',
            language: 'en-US',
            timezone: 'America/New_York',
            headless: false,
            autoSave: true
        });

        console.log('✅ Twitter quantum profile created:', twitterProfile.name);

        // Активація профілю
        await quantumManager.activateQuantumProfile(twitterProfile.id);
        console.log('✅ Twitter quantum profile activated');

        // Виконання Twitter дій
        const actions = [
            { type: 'navigate', params: { url: 'https://twitter.com' } },
            { type: 'scroll', params: { duration: 5000 } },
            { type: 'like', params: { tweetUrl: 'https://twitter.com/example/status/123' } }
        ];

        for (const action of actions) {
            try {
                console.log(`🎯 Executing action: ${action.type}`);
                await quantumManager.useQuantumProfile(
                    twitterProfile.id,
                    action.type,
                    action.params
                );
                console.log(`✅ Action ${action.type} completed`);
            } catch (error) {
                console.log(`⚠️ Action ${action.type} failed:`, error.message);
            }
        }

        // Отримання статистики використання
        const profile = await quantumManager.getQuantumProfile(twitterProfile.id);
        console.log('📊 Profile usage stats:', {
            usageCount: profile.usageCount,
            lastUsed: profile.lastUsed
        });

        // Очищення
        await quantumManager.deactivateQuantumProfile(twitterProfile.id);
        await quantumManager.deleteQuantumProfile(twitterProfile.id);
        await quantumManager.close();

        console.log('✅ Twitter quantum profile example completed');

    } catch (error) {
        console.error('❌ Error in Twitter example:', error);
    }
}

// Запуск прикладів
if (require.main === module) {
    console.log('🚀 Starting Quantum Profiles Examples...\n');
    
    // Основний приклад
    quantumProfilesExample()
        .then(() => {
            console.log('\n' + '='.repeat(50));
            return quantumProfilesWithProxyExample();
        })
        .then(() => {
            console.log('\n' + '='.repeat(50));
            return quantumProfilesTwitterExample();
        })
        .then(() => {
            console.log('\n🎉 All examples completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Examples failed:', error);
            process.exit(1);
        });
}

module.exports = {
    quantumProfilesExample,
    quantumProfilesWithProxyExample,
    quantumProfilesTwitterExample
}; 