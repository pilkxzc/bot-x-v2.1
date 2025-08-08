# Квантові Профілі (Quantum Profiles)

## Огляд

Система квантових профілів дозволяє створювати профілі та браузери разом як єдине ціле. Кожен квантовий профіль автоматично створює пов'язаний браузер з унікальними налаштуваннями та зберігає стан між сесіями.

## Основні Переваги

- **Автоматична синхронізація**: Профіль і браузер створюються разом
- **Збереження стану**: Автоматичне збереження cookies, localStorage та сесій
- **Управління життєвим циклом**: Легке активування/деактивація профілів
- **Статистика використання**: Відстеження використання кожного профілю
- **Масові операції**: Створення та управління багатьма профілями одночасно

## Структура Квантового Профілю

```javascript
{
  id: "quantum-id",
  profileId: "profile-id",
  browserId: "browser-id",
  name: "Profile Name",
  type: "desktop|mobile",
  status: "active|inactive",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  lastUsed: "2024-01-01T00:00:00.000Z",
  usageCount: 0,
  settings: {
    autoSave: true,
    autoRestore: true,
    sessionTimeout: 3600000
  }
}
```

## API Endpoints

### Створення Квантового Профілю

```http
POST /api/quantum/create
Content-Type: application/json

{
  "name": "My Quantum Profile",
  "type": "desktop",
  "platform": "windows",
  "language": "uk-UA",
  "timezone": "Europe/Kiev",
  "headless": false,
  "autoSave": true,
  "autoRestore": true,
  "proxy": {
    "host": "proxy.example.com",
    "port": 8080,
    "type": "http",
    "username": "user",
    "password": "pass"
  }
}
```

### Отримання Всіх Профілів

```http
GET /api/quantum/all
```

### Активація Профілю

```http
POST /api/quantum/{quantumId}/activate
```

### Деактивація Профілю

```http
POST /api/quantum/{quantumId}/deactivate
```

### Використання Профілю

```http
POST /api/quantum/{quantumId}/use
Content-Type: application/json

{
  "action": "navigate",
  "params": {
    "url": "https://twitter.com"
  }
}
```

### Масове Створення

```http
POST /api/quantum/bulk/create
Content-Type: application/json

{
  "profiles": [
    {
      "name": "Profile 1",
      "type": "desktop"
    },
    {
      "name": "Profile 2",
      "type": "mobile"
    }
  ]
}
```

## Приклади Використання

### Базовий Приклад

```javascript
const QuantumProfileManager = require('./src/profiles/QuantumProfileManager');

async function example() {
    const quantumManager = new QuantumProfileManager();
    await quantumManager.init();

    // Створення квантового профілю
    const profile = await quantumManager.createQuantumProfile({
        name: 'My Profile',
        type: 'desktop',
        headless: false
    });

    // Активація профілю
    await quantumManager.activateQuantumProfile(profile.id);

    // Використання профілю
    await quantumManager.useQuantumProfile(profile.id, 'navigate', {
        url: 'https://twitter.com'
    });

    // Деактивація профілю
    await quantumManager.deactivateQuantumProfile(profile.id);

    await quantumManager.close();
}
```

### Робота з Twitter

```javascript
async function twitterExample() {
    const quantumManager = new QuantumProfileManager();
    await quantumManager.init();

    const profile = await quantumManager.createQuantumProfile({
        name: 'Twitter Bot',
        type: 'desktop',
        platform: 'windows',
        language: 'en-US'
    });

    await quantumManager.activateQuantumProfile(profile.id);

    // Виконання Twitter дій
    const actions = [
        { type: 'navigate', params: { url: 'https://twitter.com' } },
        { type: 'scroll', params: { duration: 5000 } },
        { type: 'like', params: { tweetUrl: 'https://twitter.com/example/status/123' } }
    ];

    for (const action of actions) {
        await quantumManager.useQuantumProfile(profile.id, action.type, action.params);
    }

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
    
    // Перевірка IP через проксі
    await quantumManager.useQuantumProfile(profile.id, 'navigate', {
        url: 'https://httpbin.org/ip'
    });

    await quantumManager.close();
}
```

## Налаштування

### Автоматичне Збереження

```javascript
{
  "autoSave": true,        // Автоматично зберігати стан
  "autoRestore": true,     // Автоматично відновлювати стан
  "sessionTimeout": 3600000 // Таймаут сесії (1 година)
}
```

### Типи Профілів

- **desktop**: Десктопний браузер з повним інтерфейсом
- **mobile**: Мобільний браузер з відповідним user-agent

### Платформи

- **windows**: Windows-специфічні налаштування
- **mac**: macOS-специфічні налаштування
- **linux**: Linux-специфічні налаштування

## Статистика

Система збирає статистику використання:

- Кількість використань профілю
- Останній час використання
- Статус активності
- Загальна статистика по всіх профілях

## Експорт/Імпорт

### Експорт Профілю

```http
GET /api/quantum/{quantumId}/export
```

### Імпорт Профілю

```http
POST /api/quantum/import
Content-Type: application/json

{
  "exportData": {
    "quantumProfile": { ... },
    "profile": { ... },
    "exportDate": "2024-01-01T00:00:00.000Z",
    "version": "1.0"
  }
}
```

## Обробка Помилок

Всі операції повертають детальні повідомлення про помилки:

```javascript
try {
    await quantumManager.createQuantumProfile(profileData);
} catch (error) {
    console.error('Error:', error.message);
    // Обробка помилки
}
```

## Безпека

- Шифрування чутливих даних
- Ізоляція профілів браузера
- Безпечне зберігання паролів
- Валідація вхідних даних

## Моніторинг

Система надає детальне логування:

```javascript
logger.info('Quantum profile created:', profileName);
logger.error('Failed to activate profile:', error);
```

## Висновок

Квантові профілі надають потужний та зручний спосіб управління браузерами та профілями як єдиним цілом. Система автоматизує багато рутинних завдань та забезпечує надійне збереження стану між сесіями. 