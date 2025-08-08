/**
 * 🌐 Advanced Antidetect Browser - Bulk Operations Examples
 * 
 * Приклади масових операцій з проксі та профілями
 */

const BASE_URL = 'http://localhost:3000';

// ============================================================================
// 🌍 МАСОВІ ОПЕРАЦІЇ З ПРОКСІ
// ============================================================================

/**
 * Масове додавання проксі з тексту
 */
async function addProxiesFromText() {
    const proxyText = `
# HTTP проксі
http://proxy1.example.com:8080
http://proxy2.example.com:8080
http://user:pass@proxy3.example.com:8080

# HTTPS проксі
https://proxy4.example.com:8443
https://user:pass@proxy5.example.com:8443

# SOCKS5 проксі
socks5://proxy6.example.com:1080
socks5://user:pass@proxy7.example.com:1080

# Простий формат
proxy8.example.com:8080
proxy9.example.com:8080:username:password
proxy10.example.com:8080:http
`;

    try {
        const response = await fetch(`${BASE_URL}/api/proxies/bulk-text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                proxyText: proxyText,
                defaultType: 'http'
            })
        });
        
        const result = await response.json();
        console.log('✅ Масове додавання проксі:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка масового додавання проксі:', error);
    }
}

/**
 * Масове додавання проксі з файлу
 */
async function addProxiesFromFile(filePath = './proxies.txt') {
    try {
        const response = await fetch(`${BASE_URL}/api/proxies/bulk-file`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                filePath: filePath,
                defaultType: 'http'
            })
        });
        
        const result = await response.json();
        console.log('✅ Масове додавання проксі з файлу:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка масового додавання проксі з файлу:', error);
    }
}

/**
 * Експорт проксі в різних форматах
 */
async function exportProxies() {
    const formats = ['txt', 'json', 'csv'];
    
    for (const format of formats) {
        try {
            const response = await fetch(`${BASE_URL}/api/proxies/export`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filePath: `./exported-proxies.${format}`,
                    format: format
                })
            });
            
            const result = await response.json();
            console.log(`✅ Експорт проксі в ${format}:`, result);
        } catch (error) {
            console.error(`❌ Помилка експорту проксі в ${format}:`, error);
        }
    }
}

/**
 * Масове тестування проксі
 */
async function testMultipleProxies() {
    try {
        // Спочатку отримуємо всі проксі
        const proxiesResponse = await fetch(`${BASE_URL}/api/proxies`);
        const proxies = await proxiesResponse.json();
        
        if (proxies.length === 0) {
            console.log('📝 Немає проксі для тестування');
            return;
        }
        
        const proxyIds = proxies.slice(0, 5).map(p => p.id); // Тестуємо перші 5
        
        const response = await fetch(`${BASE_URL}/api/proxies/test-multiple`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ proxyIds })
        });
        
        const result = await response.json();
        console.log('🧪 Масове тестування проксі:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка масового тестування проксі:', error);
    }
}

/**
 * Очищення неактивних проксі
 */
async function cleanupInactiveProxies() {
    try {
        const response = await fetch(`${BASE_URL}/api/proxies/cleanup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ timeout: 5000 })
        });
        
        const result = await response.json();
        console.log('🧹 Очищення неактивних проксі:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка очищення проксі:', error);
    }
}

// ============================================================================
// 👤 МАСОВІ ОПЕРАЦІЇ З ПРОФІЛЯМИ
// ============================================================================

/**
 * Масове створення профілів
 */
async function createMultipleProfiles() {
    const profiles = [
        {
            name: 'Desktop Profile 1',
            type: 'desktop',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            viewport: { width: 1920, height: 1080 },
            locale: 'en-US',
            timezone: 'America/New_York'
        },
        {
            name: 'Mobile Profile 1',
            type: 'mobile',
            userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
            viewport: { width: 375, height: 667 },
            locale: 'en-US',
            timezone: 'America/Los_Angeles'
        },
        {
            name: 'Tablet Profile 1',
            type: 'tablet',
            userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
            viewport: { width: 768, height: 1024 },
            locale: 'en-GB',
            timezone: 'Europe/London'
        }
    ];

    try {
        const response = await fetch(`${BASE_URL}/api/profiles/bulk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profiles })
        });
        
        const result = await response.json();
        console.log('✅ Масове створення профілів:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка масового створення профілів:', error);
    }
}

/**
 * Створення профілів з шаблону
 */
async function createProfilesFromTemplate() {
    const template = {
        type: 'desktop',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        viewport: { width: 1366, height: 768 },
        locale: 'en-US',
        timezone: 'America/New_York'
    };

    try {
        const response = await fetch(`${BASE_URL}/api/profiles/template`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                template: template,
                count: 10,
                prefix: 'Template Profile'
            })
        });
        
        const result = await response.json();
        console.log('✅ Створення профілів з шаблону:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка створення профілів з шаблону:', error);
    }
}

/**
 * Створення профілів з різними User-Agent
 */
async function createProfilesWithUserAgents() {
    const userAgents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:89.0) Gecko/20100101 Firefox/89.0'
    ];

    try {
        const response = await fetch(`${BASE_URL}/api/profiles/useragents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userAgents: userAgents,
                prefix: 'UserAgent Profile',
                baseConfig: {
                    type: 'desktop',
                    viewport: { width: 1920, height: 1080 },
                    locale: 'en-US',
                    timezone: 'America/New_York'
                }
            })
        });
        
        const result = await response.json();
        console.log('✅ Створення профілів з User-Agent:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка створення профілів з User-Agent:', error);
    }
}

/**
 * Створення профілів для різних країн
 */
async function createCountryProfiles() {
    const countries = [
        {
            name: 'USA',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            locale: 'en-US',
            timezone: 'America/New_York',
            language: 'en'
        },
        {
            name: 'UK',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            locale: 'en-GB',
            timezone: 'Europe/London',
            language: 'en'
        },
        {
            name: 'Germany',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            locale: 'de-DE',
            timezone: 'Europe/Berlin',
            language: 'de'
        },
        {
            name: 'France',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            locale: 'fr-FR',
            timezone: 'Europe/Paris',
            language: 'fr'
        },
        {
            name: 'Japan',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            locale: 'ja-JP',
            timezone: 'Asia/Tokyo',
            language: 'ja'
        }
    ];

    try {
        const response = await fetch(`${BASE_URL}/api/profiles/countries`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                countries: countries,
                prefix: 'Country'
            })
        });
        
        const result = await response.json();
        console.log('✅ Створення профілів країн:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка створення профілів країн:', error);
    }
}

/**
 * Створення профілів з різними розмірами екрану
 */
async function createViewportProfiles() {
    const viewports = [
        { width: 1920, height: 1080 }, // Full HD
        { width: 1366, height: 768 },  // HD
        { width: 1440, height: 900 },  // MacBook
        { width: 1536, height: 864 },  // HD+
        { width: 2560, height: 1440 }, // 2K
        { width: 3840, height: 2160 }  // 4K
    ];

    try {
        const response = await fetch(`${BASE_URL}/api/profiles/viewports`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                viewports: viewports,
                prefix: 'Viewport',
                baseConfig: {
                    type: 'desktop',
                    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    locale: 'en-US',
                    timezone: 'America/New_York'
                }
            })
        });
        
        const result = await response.json();
        console.log('✅ Створення профілів з розмірами екрану:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка створення профілів з розмірами екрану:', error);
    }
}

/**
 * Створення профілів з JSON тексту
 */
async function createProfilesFromText() {
    const profileText = JSON.stringify([
        {
            name: 'JSON Profile 1',
            type: 'desktop',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            viewport: { width: 1920, height: 1080 },
            locale: 'en-US',
            timezone: 'America/New_York'
        },
        {
            name: 'JSON Profile 2',
            type: 'mobile',
            userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
            viewport: { width: 375, height: 667 },
            locale: 'en-US',
            timezone: 'America/Los_Angeles'
        }
    ], null, 2);

    try {
        const response = await fetch(`${BASE_URL}/api/profiles/text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                profileText: profileText,
                format: 'json'
            })
        });
        
        const result = await response.json();
        console.log('✅ Створення профілів з тексту:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка створення профілів з тексту:', error);
    }
}

/**
 * Експорт профілів
 */
async function exportProfiles() {
    const formats = ['json', 'csv'];
    
    for (const format of formats) {
        try {
            const response = await fetch(`${BASE_URL}/api/profiles/export`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filePath: `./exported-profiles.${format}`,
                    format: format
                })
            });
            
            const result = await response.json();
            console.log(`✅ Експорт профілів в ${format}:`, result);
        } catch (error) {
            console.error(`❌ Помилка експорту профілів в ${format}:`, error);
        }
    }
}

/**
 * Масове видалення профілів
 */
async function deleteMultipleProfiles() {
    try {
        // Спочатку отримуємо всі профілі
        const profilesResponse = await fetch(`${BASE_URL}/api/profiles`);
        const profiles = await profilesResponse.json();
        
        if (profiles.length === 0) {
            console.log('📝 Немає профілів для видалення');
            return;
        }
        
        // Видаляємо профілі з назвами, що містять "Test"
        const profilesToDelete = profiles
            .filter(p => p.name.includes('Test'))
            .map(p => p.id);
        
        if (profilesToDelete.length === 0) {
            console.log('📝 Немає тестових профілів для видалення');
            return;
        }
        
        const response = await fetch(`${BASE_URL}/api/profiles/bulk`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profileIds: profilesToDelete })
        });
        
        const result = await response.json();
        console.log('🗑️ Масове видалення профілів:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка масового видалення профілів:', error);
    }
}

/**
 * Клонування профілю
 */
async function cloneProfile() {
    try {
        // Спочатку отримуємо всі профілі
        const profilesResponse = await fetch(`${BASE_URL}/api/profiles`);
        const profiles = await profilesResponse.json();
        
        if (profiles.length === 0) {
            console.log('📝 Немає профілів для клонування');
            return;
        }
        
        const firstProfile = profiles[0];
        
        const response = await fetch(`${BASE_URL}/api/profiles/clone`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                profileId: firstProfile.id,
                newName: `${firstProfile.name} (Clone)`
            })
        });
        
        const result = await response.json();
        console.log('🔄 Клонування профілю:', result);
        return result;
    } catch (error) {
        console.error('❌ Помилка клонування профілю:', error);
    }
}

// ============================================================================
// 🎯 КОМПЛЕКСНІ ПРИКЛАДИ
// ============================================================================

/**
 * Повний приклад масових операцій
 */
async function fullBulkExample() {
    console.log('🚀 Початок комплексного прикладу масових операцій...\n');
    
    // 1. Масове додавання проксі
    console.log('1️⃣ Масове додавання проксі...');
    await addProxiesFromText();
    
    // 2. Масове створення профілів
    console.log('\n2️⃣ Масове створення профілів...');
    await createMultipleProfiles();
    
    // 3. Створення профілів з шаблону
    console.log('\n3️⃣ Створення профілів з шаблону...');
    await createProfilesFromTemplate();
    
    // 4. Створення профілів країн
    console.log('\n4️⃣ Створення профілів країн...');
    await createCountryProfiles();
    
    // 5. Тестування проксі
    console.log('\n5️⃣ Масове тестування проксі...');
    await testMultipleProxies();
    
    // 6. Експорт даних
    console.log('\n6️⃣ Експорт даних...');
    await exportProxies();
    await exportProfiles();
    
    console.log('\n✅ Комплексний приклад масових операцій завершено!');
}

/**
 * Створення тестового середовища
 */
async function createTestEnvironment() {
    console.log('🧪 Створення тестового середовища...\n');
    
    // Створюємо різноманітні профілі
    await createProfilesWithUserAgents();
    await createViewportProfiles();
    await createCountryProfiles();
    
    // Додаємо різні типи проксі
    await addProxiesFromText();
    
    console.log('✅ Тестове середовище створено!');
}

// ============================================================================
// 📤 ЕКСПОРТ ФУНКЦІЙ
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        // Проксі
        addProxiesFromText,
        addProxiesFromFile,
        exportProxies,
        testMultipleProxies,
        cleanupInactiveProxies,
        
        // Профілі
        createMultipleProfiles,
        createProfilesFromTemplate,
        createProfilesWithUserAgents,
        createCountryProfiles,
        createViewportProfiles,
        createProfilesFromText,
        exportProfiles,
        deleteMultipleProfiles,
        cloneProfile,
        
        // Комплексні приклади
        fullBulkExample,
        createTestEnvironment
    };
}

console.log('📚 Bulk Operations Examples завантажено!');
console.log('💡 Використовуйте функції для масових операцій з проксі та профілями'); 