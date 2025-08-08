const ProxyManager = require('./src/proxy-manager');

async function testAutoDetect() {
    console.log('🧪 Тестування автоматичного визначення типу проксі\n');
    
    const proxyManager = new ProxyManager();
    
    // Чекаємо ініціалізації
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Тестовий текст з проксі в різних форматах
    const testProxies = `
# Тестовий файл з проксі
141.11.55.36:48594:9DJ7XO79:0AV59FWJ
192.168.1.1:8080
10.0.0.1:3128:user:pass
proxy.example.com:1080
socks5://proxy.socks.com:1080
http://proxy.http.com:8080:username:password
https://proxy.https.com:8443
proxy.test.com:4145:user123:pass456
proxy.socks4.com:9050
proxy.custom.com:8888:admin:secret
`;

    try {
        console.log('📥 Імпортуємо проксі...\n');
        
        const result = await proxyManager.addProxiesFromText(testProxies);
        
        console.log('\n✅ Результат імпорту:');
        console.log(`   Успішно додано: ${result.successful} проксі`);
        console.log(`   Помилок: ${result.failed}`);
        
        if (result.typeStats) {
            console.log('\n📊 Розподіл за типами:');
            Object.entries(result.typeStats).forEach(([type, count]) => {
                console.log(`   ${type.toUpperCase()}: ${count}`);
            });
        }
        
        console.log('\n📋 Детальний список доданих проксі:');
        result.added.forEach((proxy, index) => {
            console.log(`${index + 1}. ${proxy.host}:${proxy.port} (${proxy.type})`);
            if (proxy.username) {
                console.log(`   Логін: ${proxy.username}, Пароль: ${proxy.password}`);
            }
        });
        
        if (result.errors.length > 0) {
            console.log('\n❌ Помилки:');
            result.errors.forEach(error => console.log(`   ${error}`));
        }
        
    } catch (error) {
        console.error('❌ Помилка тестування:', error.message);
    }
}

// Запуск тесту
testAutoDetect().catch(console.error); 