const ProxyManager = require('../src/proxy-manager');

async function demonstrateAutoDetect() {
    const proxyManager = new ProxyManager();
    
    // Чекаємо ініціалізації
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('🚀 Демонстрація автоматичного визначення типу проксі\n');
    
    // Приклад проксі в різних форматах
    const proxyExamples = `
# Різні формати проксі для тестування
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

    console.log('📝 Приклад проксі для імпорту:');
    console.log(proxyExamples);
    
    try {
        // Імпортуємо проксі з автоматичним визначенням типу
        const result = await proxyManager.addProxiesFromText(proxyExamples);
        
        console.log('\n✅ Результат імпорту:');
        console.log(JSON.stringify(result, null, 2));
        
        // Показуємо всі додані проксі
        console.log('\n📋 Всі додані проксі:');
        const allProxies = proxyManager.getAllProxies();
        allProxies.forEach((proxy, index) => {
            console.log(`${index + 1}. ${proxy.host}:${proxy.port} (${proxy.type})`);
            if (proxy.username) {
                console.log(`   Логін: ${proxy.username}, Пароль: ${proxy.password}`);
            }
        });
        
        // Статистика
        console.log('\n📊 Загальна статистика:');
        const stats = proxyManager.getStats();
        console.log(JSON.stringify(stats, null, 2));
        
    } catch (error) {
        console.error('❌ Помилка:', error.message);
    }
}

// Запуск демонстрації
if (require.main === module) {
    demonstrateAutoDetect().catch(console.error);
}

module.exports = { demonstrateAutoDetect }; 