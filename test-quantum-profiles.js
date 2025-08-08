const QuantumProfileManager = require('./src/profiles/QuantumProfileManager');
const logger = require('./src/utils/logger');

async function testQuantumProfiles() {
    console.log('🧪 Testing Quantum Profiles System...\n');
    
    const quantumManager = new QuantumProfileManager();
    
    try {
        // Ініціалізація
        console.log('1️⃣ Initializing Quantum Profile Manager...');
        await quantumManager.init();
        console.log('✅ Initialization successful\n');

        // Тест 1: Створення квантового профілю
        console.log('2️⃣ Creating quantum profile...');
        const profile = await quantumManager.createQuantumProfile({
            name: 'Test Quantum Profile',
            type: 'desktop',
            platform: 'windows',
            language: 'uk-UA',
            timezone: 'Europe/Kiev',
            headless: true, // headless для тестування
            autoSave: true,
            autoRestore: true
        });
        console.log('✅ Profile created:', profile.name, `(ID: ${profile.id})\n`);

        // Тест 2: Отримання всіх профілів
        console.log('3️⃣ Getting all quantum profiles...');
        const allProfiles = await quantumManager.getAllQuantumProfiles();
        console.log(`✅ Found ${allProfiles.length} profiles\n`);

        // Тест 3: Отримання статистики
        console.log('4️⃣ Getting statistics...');
        const stats = await quantumManager.getQuantumProfilesStats();
        console.log('✅ Statistics:', {
            total: stats.total,
            active: stats.active,
            inactive: stats.inactive,
            totalUsage: stats.totalUsage
        });
        console.log();

        // Тест 4: Активація профілю
        console.log('5️⃣ Activating quantum profile...');
        const activatedProfile = await quantumManager.activateQuantumProfile(profile.id);
        console.log('✅ Profile activated:', activatedProfile.name);
        console.log('   Status:', activatedProfile.status);
        console.log('   Usage count:', activatedProfile.usageCount);
        console.log();

        // Тест 5: Отримання детальної інформації
        console.log('6️⃣ Getting detailed profile info...');
        const detailedProfile = await quantumManager.getQuantumProfile(profile.id);
        console.log('✅ Profile details:', {
            id: detailedProfile.id,
            name: detailedProfile.name,
            type: detailedProfile.type,
            isActive: detailedProfile.isActive,
            settings: detailedProfile.settings
        });
        console.log();

        // Тест 6: Оновлення профілю
        console.log('7️⃣ Updating quantum profile...');
        await quantumManager.updateQuantumProfile(profile.id, {
            settings: {
                autoSave: false,
                sessionTimeout: 7200000
            }
        });
        console.log('✅ Profile updated\n');

        // Тест 7: Масове створення
        console.log('8️⃣ Testing bulk creation...');
        const bulkProfiles = [
            { name: 'Bulk Profile 1', type: 'desktop' },
            { name: 'Bulk Profile 2', type: 'mobile' }
        ];
        
        const bulkResults = await quantumManager.createBulkQuantumProfiles(bulkProfiles);
        const successCount = bulkResults.filter(r => r.success).length;
        console.log(`✅ Created ${successCount} bulk profiles\n`);

        // Тест 8: Деактивація профілю
        console.log('9️⃣ Deactivating quantum profile...');
        await quantumManager.deactivateQuantumProfile(profile.id);
        console.log('✅ Profile deactivated\n');

        // Тест 9: Перевірка статусу після деактивації
        console.log('🔟 Checking profile status after deactivation...');
        const deactivatedProfile = await quantumManager.getQuantumProfile(profile.id);
        console.log('✅ Profile status:', deactivatedProfile.isActive ? 'Active' : 'Inactive');
        console.log();

        // Тест 10: Видалення профілів
        console.log('1️⃣1️⃣ Cleaning up - deleting profiles...');
        
        // Видалення основного профілю
        await quantumManager.deleteQuantumProfile(profile.id);
        console.log('✅ Main profile deleted');
        
        // Видалення bulk профілів
        for (const result of bulkResults) {
            if (result.success) {
                await quantumManager.deleteQuantumProfile(result.profile.id);
                console.log(`✅ Bulk profile "${result.profile.name}" deleted`);
            }
        }
        console.log();

        // Фінальна перевірка
        console.log('1️⃣2️⃣ Final verification...');
        const finalProfiles = await quantumManager.getAllQuantumProfiles();
        const finalStats = await quantumManager.getQuantumProfilesStats();
        
        console.log(`✅ Final profile count: ${finalProfiles.length}`);
        console.log('✅ Final statistics:', {
            total: finalStats.total,
            active: finalStats.active,
            inactive: finalStats.inactive
        });
        console.log();

        console.log('🎉 All tests passed successfully!');
        console.log('✅ Quantum Profiles system is working correctly');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        logger.error('Quantum profiles test failed:', error);
        
        // Спроба очищення при помилці
        try {
            await quantumManager.closeAllQuantumProfiles();
            console.log('🧹 Cleanup completed after error');
        } catch (cleanupError) {
            console.error('❌ Cleanup failed:', cleanupError.message);
        }
    } finally {
        // Закриття менеджера
        try {
            await quantumManager.close();
            console.log('🔚 Quantum Profile Manager closed');
        } catch (closeError) {
            console.error('❌ Failed to close manager:', closeError.message);
        }
    }
}

// Тест з проксі
async function testQuantumProfilesWithProxy() {
    console.log('\n' + '='.repeat(60));
    console.log('🧪 Testing Quantum Profiles with Proxy...\n');
    
    const quantumManager = new QuantumProfileManager();
    
    try {
        await quantumManager.init();
        console.log('✅ Initialization successful\n');

        // Створення профілю з проксі
        console.log('🔧 Creating profile with proxy...');
        const profile = await quantumManager.createQuantumProfile({
            name: 'Proxy Test Profile',
            type: 'desktop',
            proxy: {
                host: '127.0.0.1',
                port: 8080,
                type: 'http'
            },
            headless: true
        });
        console.log('✅ Profile with proxy created:', profile.name);
        console.log('   Proxy:', profile.profile.proxy);
        console.log();

        // Активація профілю
        console.log('🚀 Activating profile...');
        await quantumManager.activateQuantumProfile(profile.id);
        console.log('✅ Profile activated\n');

        // Очищення
        console.log('🧹 Cleaning up...');
        await quantumManager.deactivateQuantumProfile(profile.id);
        await quantumManager.deleteQuantumProfile(profile.id);
        console.log('✅ Proxy test completed\n');

    } catch (error) {
        console.error('❌ Proxy test failed:', error.message);
    } finally {
        await quantumManager.close();
    }
}

// Запуск тестів
if (require.main === module) {
    console.log('🚀 Starting Quantum Profiles Tests...\n');
    
    testQuantumProfiles()
        .then(() => testQuantumProfilesWithProxy())
        .then(() => {
            console.log('\n🎉 All tests completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Tests failed:', error);
            process.exit(1);
        });
}

module.exports = {
    testQuantumProfiles,
    testQuantumProfilesWithProxy
}; 