# 🌐 Advanced Antidetect Browser

**Професійна система управління браузерами з антидетект-функціями, управлінням проксі та інтеграцією Twitter ботів**

[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.40+-blue.svg)](https://playwright.dev/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🚀 Швидкий старт

### 1. Клонування та встановлення
```bash
git clone <your-repo-url>
cd advanced-antidetect-browser
npm start
```

### 2. Відкриття в браузері
```
http://localhost:3000
```

**Готово!** 🎉 Ваш Advanced Antidetect Browser запущений і готовий до роботи.

## ✨ Основні можливості

### 🌐 **Управління браузерами**
- Створення ізольованих браузерних сесій
- Унікальні фінґерпринти для кожного профілю
- Підтримка headless/incognito режимів
- Антидетект-функції (обхід блокувань)

### 🔧 **Управління профілями**
- Створення кастомних профілів браузера
- Налаштування User-Agent, Viewport, Locale
- **🆕 Квантові профілі** - профіль і браузер як єдине ціле
- **Масове створення з шаблонів**
- **Створення профілів з User-Agent списків**
- **Створення профілів країн та розмірів екрану**
- **Імпорт/експорт в JSON/CSV форматах**
- **Клонування та масове видалення**
- **Вибір та масові операції з профілями**
- Збереження та відновлення сесій
- Статистика використання

### 🌍 **Управління проксі**
- Підтримка HTTP, HTTPS, SOCKS4, SOCKS5
- **🆕 Автоматичне визначення типу проксі за портом**
- Автентифікація проксі
- Тестування проксі-серверів
- **Масове додавання з тексту/файлу**
- **Підтримка різних форматів: host:port, host:port:user:pass, type://host:port**
- **Експорт в різних форматах (TXT, JSON, CSV)**
- **Масове тестування та очищення**
- **Вибір та масові операції з проксі**
- **🆕 Видалення всіх проксі за раз**
- **Очищення неактивних проксі**
- Групування та організація

### 🤖 **Twitter Bot Integration**
- Автоматизовані дії в Twitter
- Управління кількома акаунтами
- Статистика активності
- Безпечне збереження даних

### 📊 **Професійна панель управління**
- Реальний час оновлення
- WebSocket з'єднання
- Сучасний UI з Tailwind CSS
- Адаптивний дизайн

## 🛠️ Встановлення

### Системні вимоги
- **Node.js** 16.0 або вище
- **npm** або **yarn**
- **Windows 10/11**, **macOS**, або **Linux**

### Кроки встановлення

1. **Клонування репозиторію**
```bash
git clone <your-repo-url>
cd advanced-antidetect-browser
```

2. **Встановлення залежностей**
```bash
npm install
```

3. **Встановлення браузерів Playwright**
```bash
npm run install-browsers
```

4. **Запуск додатку**
```bash
npm start
```

## 📖 Використання

### 🚀 Запуск різних режимів

```bash
# Основний запуск (рекомендовано)
npm start

# Розробка з автоперезавантаженням
npm run dev

# Прямий запуск сервера
npm run server

# Інші режими
npm run basic      # Базовий режим
npm run advanced   # Розширений режим
npm run simple     # Простий режим
```

### 🌐 Доступ до інтерфейсу

Після запуску відкрийте браузер і перейдіть до:
- **Головна панель**: `http://localhost:3000`
- **API документація**: `http://localhost:3000/api/status`
- **Прямий доступ**: `http://localhost:3000/advanced-dashboard`

### 🔧 Налаштування

#### Змінні середовища (.env)
```env
PORT=3000
NODE_ENV=production
LOG_LEVEL=info
```

#### Налаштування проксі
```javascript
// Приклад налаштування проксі
{
  "name": "My Proxy",
  "type": "http",
  "host": "proxy.example.com",
  "port": 8080,
  "username": "user",
  "password": "pass"
}
```

## 📁 Структура проекту

```
advanced-antidetect-browser/
├── src/
│   ├── index-advanced-pro.js    # Головний сервер
│   ├── browser-manager.js       # Управління браузерами
│   ├── proxy-manager.js         # Управління проксі
│   ├── profiles/
│   │   └── SimpleProfileManager.js
│   ├── ui/
│   │   ├── advanced-dashboard.html
│   │   └── js/
│   │       └── advanced-app.js
│   └── utils/
│       └── logger.js
├── data/                        # Збережені дані
├── browser-profiles/            # Профілі браузерів
├── logs/                        # Логи
├── start.js                     # Скрипт запуску
└── package.json
```

## 🔌 API Endpoints

### Профілі
- `GET /api/profiles` - Отримати всі профілі
- `POST /api/profiles` - Створити профіль
- `POST /api/profiles/bulk` - Масове створення
- `POST /api/profiles/template` - Створення з шаблону
- `POST /api/profiles/useragents` - Створення з User-Agent
- `POST /api/profiles/countries` - Створення профілів країн
- `POST /api/profiles/viewports` - Створення з розмірами екрану
- `POST /api/profiles/text` - Створення з тексту
- `POST /api/profiles/file` - Створення з файлу
- `POST /api/profiles/export` - Експорт профілів
- `POST /api/profiles/clone` - Клонування профілю
- `DELETE /api/profiles/bulk` - Масове видалення
- `DELETE /api/profiles/:id` - Видалити профіль

### Браузери
- `GET /api/browsers` - Отримати всі браузери
- `POST /api/browsers` - Створити браузер
- `DELETE /api/browsers/:id` - Закрити браузер

### Проксі
- `GET /api/proxies` - Отримати всі проксі
- `POST /api/proxies` - Додати проксі
- `POST /api/proxies/bulk-text` - Масове додавання з тексту
- `POST /api/proxies/bulk-file` - Масове додавання з файлу
- `POST /api/proxies/export` - Експорт проксі
- `POST /api/proxies/test-multiple` - Масове тестування
- `POST /api/proxies/cleanup` - Очищення неактивних
- `DELETE /api/proxies/:id` - Видалити проксі
- `POST /api/proxies/:id/test` - Протестувати проксі

### Twitter Bot
- `POST /api/browsers/:id/login-twitter` - Логін в Twitter
- `POST /api/browsers/:id/twitter-action` - Виконати дію

### 🆕 Квантові Профілі
- `POST /api/quantum/create` - Створити квантовий профіль
- `GET /api/quantum/all` - Отримати всі квантові профілі
- `GET /api/quantum/:id` - Отримати квантовий профіль
- `POST /api/quantum/:id/activate` - Активувати профіль
- `POST /api/quantum/:id/deactivate` - Деактивувати профіль
- `POST /api/quantum/:id/use` - Використати профіль для дії
- `PUT /api/quantum/:id` - Оновити профіль
- `DELETE /api/quantum/:id` - Видалити профіль
- `POST /api/quantum/bulk/create` - Масове створення
- `POST /api/quantum/close-all` - Закрити всі активні профілі
- `GET /api/quantum/stats/overview` - Статистика
- `GET /api/quantum/active/list` - Активні профілі
- `GET /api/quantum/:id/export` - Експорт профілю
- `POST /api/quantum/import` - Імпорт профілю

## 🎯 Приклади використання

### Масові операції

#### Масове створення профілів
```javascript
// Створення профілів з шаблону
socket.emit('create-profiles-from-template', {
  template: existingProfile,
  count: 10,
  prefix: 'Test_'
});

// Створення профілів з User-Agent
socket.emit('create-profiles-with-useragents', {
  userAgents: ['UA1', 'UA2', 'UA3'],
  prefix: 'UA_Profile',
  baseConfig: { type: 'desktop', platform: 'windows' }
});

// Створення профілів країн
socket.emit('create-country-profiles', {
  countries: ['us', 'uk', 'ua'],
  prefix: 'Country'
});

// Створення профілів з розмірами екрану
socket.emit('create-viewport-profiles', {
  viewports: ['1920x1080', '1366x768', '1440x900'],
  prefix: 'Viewport',
  baseConfig: { type: 'desktop' }
});
```

#### Масові операції з проксі
```javascript
// Додавання проксі з тексту (автоматичне визначення типу)
socket.emit('add-proxies-from-text', {
  proxyText: `
141.11.55.36:48594:9DJ7XO79:0AV59FWJ
192.168.1.100:8080
10.0.0.1:3128:user:pass
proxy.example.com:1080
socks5://proxy.socks.com:1080
http://proxy.http.com:8080:username:password
  `,
  defaultType: 'http'
});

// Додавання проксі з файлу
socket.emit('add-proxies-from-file', {
  filePath: '/path/to/proxies.txt',
  defaultType: 'http'
});

// Тестування всіх проксі
socket.emit('test-multiple-proxies', proxyIds);

// Очищення неактивних проксі
socket.emit('cleanup-proxies', 5000); // timeout 5 seconds
```

**🆕 Підтримувані формати проксі:**
- `host:port` - простий формат
- `host:port:username:password` - з автентифікацією
- `type://host:port` - з вказаним типом
- `type://username:password@host:port` - повний формат
- `host:port:username:password:type` - з типом в кінці

**Автоматичне визначення типу за портом:**
- Порти 80, 8080, 3128, 8888 → HTTP
- Порти 443, 8443, 9443 → HTTPS  
- Порти 1080-1090 → SOCKS5
- Порти 4145, 9050 → SOCKS4

#### Імпорт/Експорт
```javascript
// Експорт профілів
socket.emit('export-profiles', {
  filePath: '/path/to/profiles.json',
  format: 'json'
});

// Експорт проксі
socket.emit('export-proxies', {
  filePath: '/path/to/proxies.txt',
  format: 'txt'
});
```

### Створення профілю з проксі
```javascript
// Через API
fetch('/api/profiles', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'My Profile',
    type: 'desktop',
    userAgent: 'Custom User Agent',
    viewport: { width: 1920, height: 1080 }
  })
});

// Створення браузера з проксі
fetch('/api/browsers', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    profileId: 'profile-id',
    proxyId: 'proxy-id',
    options: {
      headless: false,
      userAgent: 'Custom UA'
    }
  })
});
```

### WebSocket події
```javascript
// Підключення до WebSocket
const socket = io();

// Отримання даних
socket.emit('get-profiles');
socket.on('profiles-list', (profiles) => {
  console.log('Profiles:', profiles);
});

// Створення профілю
socket.emit('create-profile', {
  name: 'New Profile',
  type: 'mobile'
});
```

### 🆕 Квантові Профілі
```javascript
// Створення квантового профілю
const quantumProfile = await fetch('/api/quantum/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'My Quantum Profile',
    type: 'desktop',
    platform: 'windows',
    language: 'uk-UA',
    timezone: 'Europe/Kiev',
    headless: false,
    autoSave: true,
    autoRestore: true
  })
}).then(r => r.json());

// Активація профілю
await fetch(`/api/quantum/${quantumProfile.id}/activate`, {
  method: 'POST'
});

// Використання профілю для дії
await fetch(`/api/quantum/${quantumProfile.id}/use`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'navigate',
    params: { url: 'https://twitter.com' }
  })
});

// Масове створення квантових профілів
const bulkResults = await fetch('/api/quantum/bulk/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    profiles: [
      { name: 'Quantum Profile 1', type: 'desktop' },
      { name: 'Quantum Profile 2', type: 'mobile' }
    ]
  })
}).then(r => r.json());
```

## 🛡️ Безпека

### Рекомендації
- Використовуйте HTTPS в продакшені
- Обмежте доступ до API
- Регулярно оновлюйте залежності
- Використовуйте сильні паролі для проксі

### Налаштування безпеки
```javascript
// Додавання middleware для безпеки
app.use(helmet());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 хвилин
  max: 100 // максимум 100 запитів
}));
```

## 🐛 Вирішення проблем

### Поширені помилки

#### 1. Порт 3000 зайнятий
```bash
# Знайти процес
netstat -ano | findstr :3000

# Закрити процес
taskkill /PID <process-id> /F

# Або використати інший порт
PORT=3001 npm start
```

#### 2. Playwright браузери не встановлені
```bash
npm run install-browsers
```

#### 3. Помилки з проксі
- Перевірте правильність налаштувань
- Протестуйте проксі через інтерфейс
- Переконайтеся що проксі активний

#### 4. Проблеми з WebSocket
- Перевірте налаштування файрвола
- Переконайтеся що порт відкритий
- Перевірте консоль браузера на помилки

## 📈 Розвиток проекту

### Плани на майбутнє
- [ ] Підтримка інших соціальних мереж
- [ ] Розширені антидетект-функції
- [ ] Інтеграція з базами даних
- [ ] Docker контейнеризація
- [ ] Мобільний додаток

### Внесок в проект
1. Fork репозиторію
2. Створіть feature branch
3. Зробіть зміни
4. Додайте тести
5. Створіть Pull Request

## 📄 Ліцензія

Цей проект ліцензований під MIT License - дивіться файл [LICENSE](LICENSE) для деталей.

## 🚀 Нові функції v2.1.0

### 🌍 Масові операції з проксі
- **Масове додавання з тексту** - Підтримка різних форматів (host:port, type://host:port, з автентифікацією)
- **Масове додавання з файлу** - Імпорт проксі з TXT файлів
- **Експорт в різних форматах** - TXT, JSON, CSV
- **Масове тестування** - Паралельна перевірка кількох проксі
- **Очищення неактивних** - Автоматичне видалення неактивних проксі

### 👤 Масові операції з профілями
- **Масове створення** - Створення кількох профілів одночасно
- **Створення з шаблону** - Генерація профілів на основі шаблону
- **Профілі країн** - Автоматичне створення профілів для різних країн
- **Профілі розмірів екрану** - Профілі для різних розмірів моніторів
- **Імпорт/експорт** - Підтримка JSON та CSV форматів
- **Клонування** - Швидке копіювання існуючих профілів

### 📁 Приклади та зразки
- `examples/bulk-operations.js` - Повні приклади масових операцій
- `examples/sample-proxies.txt` - Зразки проксі в різних форматах
- `examples/sample-profiles.json` - Готові профілі для імпорту

## 🤝 Підтримка

Якщо у вас є питання або проблеми:
- Створіть Issue в GitHub
- Зверніться до документації
- Перевірте розділ "Вирішення проблем"
- Використовуйте приклади в папці `examples/`

---

**Made with ❤️ for the automation community** 

## 📚 Документація

- [Швидкий старт](QUICK_START.md)
- [Встановлення](INSTALL.md)
- [Запуск](LAUNCH.md)
- [Архітектура](ARCHITECTURE.md)
- **[Масові операції](BULK_OPERATIONS.md)** - Детальна інструкція по масовим операціям
- [Версії](VERSION.md)

## 🤝 Внесок

Вітаємо внесок у проект! Будь ласка, прочитайте [CONTRIBUTING.md](CONTRIBUTING.md) для деталей. 