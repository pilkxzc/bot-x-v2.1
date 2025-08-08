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
- Збереження та відновлення сесій
- Статистика використання

### 🌍 **Управління проксі**
- Підтримка HTTP, HTTPS, SOCKS4, SOCKS5
- Автентифікація проксі
- Тестування проксі-серверів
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
- `DELETE /api/profiles/:id` - Видалити профіль

### Браузери
- `GET /api/browsers` - Отримати всі браузери
- `POST /api/browsers` - Створити браузер
- `DELETE /api/browsers/:id` - Закрити браузер

### Проксі
- `GET /api/proxies` - Отримати всі проксі
- `POST /api/proxies` - Додати проксі
- `DELETE /api/proxies/:id` - Видалити проксі
- `POST /api/proxies/:id/test` - Протестувати проксі

### Twitter Bot
- `POST /api/browsers/:id/login-twitter` - Логін в Twitter
- `POST /api/browsers/:id/twitter-action` - Виконати дію

## 🎯 Приклади використання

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

## 🤝 Підтримка

Якщо у вас є питання або проблеми:
- Створіть Issue в GitHub
- Зверніться до документації
- Перевірте розділ "Вирішення проблем"

---

**Made with ❤️ for the automation community** 