# 🚀 Налаштування Квантових Профілів

## Швидкий Старт

### 1. Запуск Демо
```bash
# Запуск демонстрації квантових профілів
npm run quantum-demo

# Або
node src/index-quantum.js
```

### 2. Тестування
```bash
# Запуск тестів квантових профілів
npm run test-quantum

# Або
node test-quantum-profiles.js
```

### 3. Приклади Використання
```bash
# Запуск прикладів
node examples/quantum-profiles-example.js
```

## Структура Файлів

```
src/
├── profiles/
│   └── QuantumProfileManager.js    # Основний клас квантових профілів
├── api/
│   └── quantum-routes.js           # API маршрути для квантових профілів
├── index-quantum.js                # Демо сервер
└── ...

examples/
└── quantum-profiles-example.js     # Приклади використання

test-quantum-profiles.js            # Тести
QUANTUM_PROFILES.md                 # Документація
QUANTUM_SETUP.md                    # Цей файл
```

## API Endpoints

### Основні Операції

| Метод | Endpoint | Опис |
|-------|----------|------|
| POST | `/api/quantum/create` | Створити квантовий профіль |
| GET | `/api/quantum/all` | Отримати всі профілі |
| GET | `/api/quantum/:id` | Отримати профіль за ID |
| POST | `/api/quantum/:id/activate` | Активувати профіль |
| POST | `/api/quantum/:id/deactivate` | Деактивувати профіль |
| POST | `/api/quantum/:id/use` | Використати профіль |
| PUT | `/api/quantum/:id` | Оновити профіль |
| DELETE | `/api/quantum/:id` | Видалити профіль |

### Масові Операції

| Метод | Endpoint | Опис |
|-------|----------|------|
| POST | `/api/quantum/bulk/create` | Масове створення |
| POST | `/api/quantum/close-all` | Закрити всі активні |
| GET | `/api/quantum/stats/overview` | Статистика |
| GET | `/api/quantum/active/list` | Активні профілі |

### Експорт/Імпорт

| Метод | Endpoint | Опис |
|-------|----------|------|
| GET | `/api/quantum/:id/export` | Експорт профілю |
| POST | `/api/quantum/import` | Імпорт профілю |

## Приклади Використання

### Створення Квантового Профілю

```javascript
const QuantumProfileManager = require('./src/profiles/QuantumProfileManager');

async function createProfile() {
    const quantumManager = new QuantumProfileManager();
    await quantumManager.init();

    const profile = await quantumManager.createQuantumProfile({
        name: 'Мій Квантовий Профіль',
        type: 'desktop',
        platform: 'windows',
        language: 'uk-UA',
        timezone: 'Europe/Kiev',
        headless: false,
        autoSave: true,
        autoRestore: true
    });

    console.log('Профіль створено:', profile.name);
    await quantumManager.close();
}
```

### Робота з Twitter

```javascript
async function twitterExample() {
    const quantumManager = new QuantumProfileManager();
    await quantumManager.init();

    // Створення профілю
    const profile = await quantumManager.createQuantumProfile({
        name: 'Twitter Bot',
        type: 'desktop',
        platform: 'windows',
        language: 'en-US'
    });

    // Активація
    await quantumManager.activateQuantumProfile(profile.id);

    // Виконання дій
    await quantumManager.useQuantumProfile(profile.id, 'navigate', {
        url: 'https://twitter.com'
    });

    await quantumManager.useQuantumProfile(profile.id, 'scroll', {
        duration: 5000
    });

    // Очищення
    await quantumManager.deactivateQuantumProfile(profile.id);
    await quantumManager.deleteQuantumProfile(profile.id);
    await quantumManager.close();
}
```

### Робота з Проксі

```javascript
async function proxyExample() {
    const quantumManager = new QuantumProfileManager();
    await quantumManager.init();

    const profile = await quantumManager.createQuantumProfile({
        name: 'Proxy Profile',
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

    await quantumManager.activateQuantumProfile(profile.id);
    
    // Перевірка IP
    await quantumManager.useQuantumProfile(profile.id, 'navigate', {
        url: 'https://httpbin.org/ip'
    });

    await quantumManager.close();
}
```

## Налаштування

### Змінні Середовища

```bash
# Порт для демо сервера
PORT=3001

# Шлях до бази даних
DB_PATH=./data/quantum-profiles.json

# Ключ шифрування
ENCRYPTION_KEY=your-32-character-encryption-key
```

### Конфігурація Профілю

```javascript
{
    name: 'Profile Name',           // Обов'язково
    type: 'desktop|mobile',         // За замовчуванням: desktop
    platform: 'windows|mac|linux',  // За замовчуванням: windows
    language: 'uk-UA',              // За замовчуванням: uk-UA
    timezone: 'Europe/Kiev',        // За замовчуванням: Europe/Kiev
    headless: true,                 // За замовчуванням: true
    autoSave: true,                 // За замовчуванням: true
    autoRestore: true,              // За замовчуванням: true
    sessionTimeout: 3600000,        // За замовчуванням: 1 година
    proxy: {                        // Опціонально
        host: 'proxy.example.com',
        port: 8080,
        type: 'http|https|socks4|socks5',
        username: 'user',
        password: 'pass'
    }
}
```

## Моніторинг та Логування

### Логи

Система автоматично логує всі операції:

```javascript
logger.info('Quantum profile created:', profileName);
logger.error('Failed to activate profile:', error);
```

### Статистика

```javascript
const stats = await quantumManager.getQuantumProfilesStats();
console.log('Статистика:', {
    total: stats.total,           // Всього профілів
    active: stats.active,         // Активних
    inactive: stats.inactive,     // Неактивних
    totalUsage: stats.totalUsage, // Загальне використання
    averageUsage: stats.averageUsage // Середнє використання
});
```

## Безпека

### Рекомендації

1. **Шифрування**: Використовуйте сильний ключ шифрування
2. **Ізоляція**: Кожен профіль має окрему директорію
3. **Валідація**: Всі вхідні дані валідуються
4. **Очищення**: Регулярно видаляйте невикористані профілі

### Налаштування Безпеки

```javascript
// Встановлення ключа шифрування
process.env.ENCRYPTION_KEY = 'your-32-character-encryption-key';

// Обмеження доступу до API
app.use('/api/quantum', authMiddleware);
```

## Вирішення Проблем

### Поширені Помилки

#### 1. "Failed to initialize QuantumProfileManager"
```bash
# Перевірте права доступу до директорії data/
chmod 755 data/
```

#### 2. "Profile not found"
```bash
# Перевірте ID профілю
# Використовуйте getAllQuantumProfiles() для отримання списку
```

#### 3. "Browser creation failed"
```bash
# Встановіть браузери Playwright
npm run install-browsers
```

### Діагностика

```javascript
// Перевірка стану менеджера
console.log('Manager initialized:', quantumManager.db !== null);
console.log('Active profiles:', quantumManager.quantumProfiles.size);

// Перевірка бази даних
const profiles = await quantumManager.getAllQuantumProfiles();
console.log('Total profiles in DB:', profiles.length);
```

## Інтеграція з Існуючим Кодом

### Додавання до Основного Додатку

```javascript
// В src/index-advanced-pro.js
const quantumRoutes = require('./api/quantum-routes');

// Додавання маршрутів
app.use('/api/quantum', quantumRoutes);
```

### Використання з WebSocket

```javascript
// В WebSocket обробнику
socket.on('create-quantum-profile', async (data) => {
    try {
        const profile = await quantumManager.createQuantumProfile(data);
        socket.emit('quantum-profile-created', profile);
    } catch (error) {
        socket.emit('error', error.message);
    }
});
```

## Висновок

Квантові профілі надають потужний та зручний спосіб управління браузерами та профілями як єдиним цілим. Система автоматизує багато рутинних завдань та забезпечує надійне збереження стану між сесіями.

Для початку роботи:
1. Запустіть демо: `npm run quantum-demo`
2. Відкрийте http://localhost:3001
3. Створіть свій перший квантовий профіль!

🎉 **Готово до роботи!** 