const ProxyManager = require('./src/proxy-manager');

async function testDeleteAllProxies() {
    console.log('🧪 Тестування функції видалення всіх проксі\n');

    const proxyManager = new ProxyManager();
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait for initialization

    // Додаємо тестові проксі
    const testProxies = [
        { host: '192.168.1.1', port: 8080, type: 'http' },
        { host: '10.0.0.1', port: 3128, type: 'http', username: 'user1', password: 'pass1' },
        { host: 'proxy.example.com', port: 1080, type: 'socks5' },
        { host: 'proxy.test.com', port: 4145, type: 'socks4' }
    ];

    console.log('📥 Додаємо тестові проксі...');
    for (const proxyData of testProxies) {
        await proxyManager.addProxy(proxyData);
    }

    console.log(`✅ Додано ${testProxies.length} проксі`);
    console.log(`📊 Загальна кількість проксі: ${proxyManager.getAllProxies().length}`);

    // Тестуємо видалення всіх проксі
    console.log('\n🗑️ Тестуємо видалення всіх проксі...');
    try {
        const result = await proxyManager.deleteAllProxies();
        console.log('✅ Результат видалення:');
        console.log(JSON.stringify(result, null, 2));

        const remainingProxies = proxyManager.getAllProxies();
        console.log(`📊 Проксі після видалення: ${remainingProxies.length}`);

        if (remainingProxies.length === 0) {
            console.log('✅ Всі проксі успішно видалено!');
        } else {
            console.log('❌ Помилка: не всі проксі видалено');
        }

    } catch (error) {
        console.error('❌ Помилка при видаленні:', error.message);
    }

    // Тестуємо видалення коли немає проксі
    console.log('\n🧪 Тестуємо видалення коли немає проксі...');
    try {
        const result = await proxyManager.deleteAllProxies();
        console.log('✅ Результат (коли немає проксі):');
        console.log(JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('❌ Помилка:', error.message);
    }
}

if (require.main === module) {
    testDeleteAllProxies().catch(console.error);
}

module.exports = { testDeleteAllProxies }; 