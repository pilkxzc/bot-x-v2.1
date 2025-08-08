# Архітектура Antidetect Browser

## Загальний огляд

Antidetect Browser - це комплексна система для автоматизації браузерів з розширеними антидетект-функціями та панеллю керування Twitter ботами. Система побудована на модульній архітектурі з використанням Node.js, Express, Playwright та WebSocket.

## Архітектурна діаграма

```
┌─────────────────────────────────────────────────────────────┐
│                    Web Interface (UI)                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────┐ │
│  │   Profiles  │ │ Twitter Bot │ │   Proxies   │ │  Logs   │ │
│  │   Tab       │ │   Tab       │ │   Tab       │ │  Tab    │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    WebSocket Connection                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────┐ │
│  │ Real-time   │ │ Profile     │ │ Bot Status  │ │ Error   │ │
│  │ Updates     │ │ Management  │ │ Updates     │ │ Events  │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Express Server                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────┐ │
│  │   Static    │ │   REST API  │ │ WebSocket   │ │ Middle- │ │
│  │   Files     │ │   Routes    │ │   Server    │ │  ware   │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Core Components                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────┐ │
│  │ Profile     │ │ Browser     │ │ Twitter     │ │ Finger- │ │
│  │ Manager     │ │ Manager     │ │ Bot         │ │  print  │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                              │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────┐ │
│  │ SQLite      │ │ File        │ │ Log         │ │ Cache   │ │
│  │ Database    │ │ System      │ │ Files       │ │ Memory  │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Компоненти системи

### 1. Web Interface (src/ui/)
**Призначення**: Веб-інтерфейс для керування системою

**Технології**:
- HTML5, CSS3 (Tailwind CSS)
- JavaScript (ES6+)
- Socket.IO Client
- Font Awesome Icons

**Основні функції**:
- Управління профілями браузерів
- Керування Twitter ботами
- Налаштування проксі
- Перегляд логів та статистики

**Файли**:
- `index.html` - головна сторінка
- `js/app.js` - логіка фронтенду

### 2. Express Server (src/index.js)
**Призначення**: Основний сервер додатку

**Технології**:
- Express.js
- Socket.IO
- Helmet (безпека)
- CORS
- Winston (логування)

**Основні функції**:
- Обслуговування статичних файлів
- REST API маршрути
- WebSocket з'єднання
- Middleware для безпеки

### 3. Profile Manager (src/profiles/ProfileManager.js)
**Призначення**: Управління профілями браузерів

**Технології**:
- SQLite3
- Crypto (шифрування)
- UUID

**Основні функції**:
- CRUD операції з профілями
- Збереження cookies та localStorage
- Управління проксі
- Шифрування конфіденційних даних

**Структура бази даних**:
```sql
-- Профілі
profiles (id, name, type, user_agent, fingerprint, proxy_config, created_at, updated_at, is_active)

-- Cookies
cookies (id, profile_id, domain, name, value, path, expires, secure, http_only, created_at)

-- LocalStorage
local_storage (id, profile_id, domain, key, value, created_at)

-- Сесії
sessions (id, profile_id, status, started_at, ended_at, activity_count)

-- Проксі
proxies (id, host, port, type, username, password, is_active, last_used, success_count, fail_count, created_at)
```

### 4. Browser Manager (src/core/BrowserManager.js)
**Призначення**: Управління браузерами та автоматизацією

**Технології**:
- Playwright
- Ghost-cursor
- Fingerprint Manager

**Основні функції**:
- Створення та управління браузерами
- Емуляція рухів миші
- Ін'єкція антидетект-скриптів
- Управління сесіями

**Ключові особливості**:
- Підтримка множинних профілів
- Реалістична емуляція користувача
- Автоматичне управління ресурсами

### 5. Fingerprint Manager (src/fingerprint/FingerprintManager.js)
**Призначення**: Генерація та управління fingerprint'ами

**Технології**:
- Crypto (генерація хешів)
- Масиви User-Agent'ів
- Конфігурації браузерів

**Основні функції**:
- Генерація унікальних fingerprint'ів
- Емуляція Canvas, WebGL, AudioContext
- Приховування автоматизації
- Ротація User-Agent'ів

**Типи fingerprint'ів**:
- User-Agent
- Screen Resolution
- Timezone
- Language
- Canvas Hash
- WebGL Vendor/Renderer
- Audio Context
- WebRTC
- Fonts
- Hardware Concurrency

### 6. Twitter Bot (src/twitter/TwitterBot.js)
**Призначення**: Автоматизація Twitter дій

**Технології**:
- Playwright
- UUID
- Winston (логування)

**Основні функції**:
- Автоматичний вхід в Twitter
- Лайки, фолови, ретвіти
- Постинг твітів
- Масові операції
- Автоматичний лайк за хештегами

**Типи дій**:
- `like` - лайк твіту
- `follow` - підписка на користувача
- `retweet` - ретвіт
- `tweet` - постинг твіту
- `scroll` - скролінг стрічки

### 7. API Routes (src/api/routes.js)
**Призначення**: REST API для зовнішнього керування

**Технології**:
- Express Router
- Middleware для валідації
- Error handling

**Основні endpoints**:
```
GET    /api/profiles              - Список профілів
POST   /api/profiles              - Створити профіль
PUT    /api/profiles/:id          - Оновити профіль
DELETE /api/profiles/:id          - Видалити профіль

POST   /api/twitter/login         - Вхід в Twitter
POST   /api/twitter/start         - Запуск бота
POST   /api/twitter/stop/:id      - Зупинка бота
GET    /api/twitter/sessions      - Статус сесій
GET    /api/twitter/stats         - Статистика

GET    /api/proxies               - Список проксі
POST   /api/proxies               - Додати проксі
DELETE /api/proxies/:id           - Видалити проксі

GET    /api/stats                 - Загальна статистика
GET    /api/health                - Health check
```

### 8. Logger (src/utils/logger.js)
**Призначення**: Централізоване логування

**Технології**:
- Winston
- Ротація логів
- Різні рівні логування

**Типи логів**:
- `combined.log` - всі логи
- `error.log` - тільки помилки
- `twitter-bot.log` - логи Twitter ботів

## Потоки даних

### 1. Створення профілю
```
UI → WebSocket → Server → ProfileManager → Database
                ↓
            Response → WebSocket → UI
```

### 2. Запуск Twitter бота
```
UI → WebSocket → Server → TwitterBot → BrowserManager → Playwright
                ↓
            Response → WebSocket → UI
```

### 3. Отримання статистики
```
UI → REST API → Server → Managers → Database
                ↓
            Response → UI
```

## Безпека

### 1. Шифрування
- Всі паролі шифруються з використанням AES-256-CBC
- Ключі шифрування зберігаються в змінних середовища
- Автоматична ротація ключів

### 2. Валідація
- Вхідні дані валідуються на всіх рівнях
- Sanitization користувацького вводу
- Захист від SQL injection

### 3. Аутентифікація
- JWT токени для API
- Session management
- Rate limiting

## Масштабування

### 1. Горизонтальне масштабування
- Можливість запуску множинних екземплярів
- Load balancing через nginx
- Shared database

### 2. Вертикальне масштабування
- Оптимізація використання пам'яті
- Pooling з'єднань з базою даних
- Кешування результатів

### 3. Моніторинг
- Health checks
- Метрики продуктивності
- Автоматичне відновлення

## Розширення

### 1. Нові платформи
Система легко розширюється для підтримки інших соціальних мереж:
- Instagram
- Facebook
- LinkedIn
- TikTok

### 2. Нові типи дій
Можна додавати нові типи автоматизації:
- Коментарі
- Повідомлення
- Stories
- Live streams

### 3. Інтеграції
- CRM системи
- Analytics платформи
- Notification сервіси
- Backup рішення

## Тестування

### 1. Unit тести
- Jest для тестування окремих модулів
- Mock об'єкти для зовнішніх залежностей
- Coverage reports

### 2. Integration тести
- Тестування API endpoints
- Тестування WebSocket з'єднань
- Тестування бази даних

### 3. E2E тести
- Playwright для тестування UI
- Автоматизовані сценарії
- Cross-browser тестування

## Розгортання

### 1. Development
```bash
npm run dev
```

### 2. Production
```bash
npm start
# або
pm2 start src/index.js
```

### 3. Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Моніторинг та логування

### 1. Метрики
- Кількість активних профілів
- Кількість активних ботів
- Успішність операцій
- Час відповіді

### 2. Алерти
- Помилки в системі
- Високе навантаження
- Проблеми з базою даних
- Закриття браузерів

### 3. Логування
- Структуровані логи
- Різні рівні деталізації
- Автоматична ротація
- Централізоване зберігання 