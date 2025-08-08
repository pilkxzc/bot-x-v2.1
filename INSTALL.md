# Інструкції по встановленню Antidetect Browser

## Системні вимоги

- **Node.js**: версія 16.0 або вище
- **npm**: версія 8.0 або вище
- **Операційна система**: Windows 10/11, macOS 10.15+, Ubuntu 18.04+
- **RAM**: мінімум 4GB (рекомендовано 8GB+)
- **Дисковий простір**: мінімум 2GB вільного місця

## Крок 1: Встановлення Node.js

### Windows
1. Завантажте Node.js з [офіційного сайту](https://nodejs.org/)
2. Встановіть Node.js, використовуючи стандартні налаштування
3. Перевірте встановлення:
   ```bash
   node --version
   npm --version
   ```

### macOS
```bash
# Використовуючи Homebrew
brew install node

# Або завантажте з офіційного сайту
```

### Ubuntu/Debian
```bash
# Додавання репозиторію NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Встановлення Node.js
sudo apt-get install -y nodejs

# Перевірка версії
node --version
npm --version
```

## Крок 2: Клонування проекту

```bash
# Клонування репозиторію
git clone <repository-url>
cd antidetect-browser

# Або якщо ви завантажили архів
# Розпакуйте архів і перейдіть в директорію
```

## Крок 3: Встановлення залежностей

```bash
# Встановлення всіх залежностей
npm install

# Або використовуючи yarn
yarn install
```

## Крок 4: Налаштування середовища

1. Створіть файл `.env` на основі `env.example`:
   ```bash
   cp env.example .env
   ```

2. Відредагуйте файл `.env` з вашими налаштуваннями:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Database Configuration
   DB_PATH=./data/profiles.db
   ENCRYPTION_KEY=your-super-secret-encryption-key-32-chars-long

   # Logging Configuration
   LOG_LEVEL=info

   # Proxy Configuration (опціонально)
   PROXY_LIST=proxy1.example.com:8080,proxy2.example.com:8080

   # Twitter API Configuration (опціонально)
   TWITTER_API_KEY=your_twitter_api_key
   TWITTER_API_SECRET=your_twitter_api_secret

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-32-chars-long
   ```

## Крок 5: Встановлення браузерів

### Playwright (автоматично)
```bash
# Встановлення браузерів для Playwright
npx playwright install chromium
```

### Puppeteer (опціонально)
```bash
# Встановлення Chromium для Puppeteer
npm run puppeteer:install
```

## Крок 6: Створення директорій

```bash
# Створення необхідних директорій
mkdir -p data
mkdir -p logs
mkdir -p data/browser-profiles
```

## Крок 7: Запуск сервера

### Режим розробки
```bash
# Запуск з автоматичним перезавантаженням
npm run dev
```

### Продакшн режим
```bash
# Звичайний запуск
npm start

# Або з PM2 (рекомендовано для продакшну)
npm install -g pm2
pm2 start src/index.js --name "antidetect-browser"
pm2 save
pm2 startup
```

## Крок 8: Перевірка роботи

1. Відкрийте браузер і перейдіть на `http://localhost:3000`
2. Ви повинні побачити веб-інтерфейс Antidetect Browser
3. Перевірте статус сервера: `http://localhost:3000/api/health`

## Налаштування для різних середовищ

### Розробка
```env
NODE_ENV=development
LOG_LEVEL=debug
BROWSER_HEADLESS=false
```

### Тестування
```env
NODE_ENV=test
LOG_LEVEL=warn
BROWSER_HEADLESS=true
```

### Продакшн
```env
NODE_ENV=production
LOG_LEVEL=info
BROWSER_HEADLESS=true
PORT=3000
```

## Налаштування проксі

### HTTP/SOCKS5 проксі
1. Додайте проксі через веб-інтерфейс
2. Або використовуйте API:
   ```bash
   curl -X POST http://localhost:3000/api/proxies \
     -H "Content-Type: application/json" \
     -d '{
       "host": "proxy.example.com",
       "port": 8080,
       "type": "http",
       "username": "user",
       "password": "pass"
     }'
   ```

### Ротація проксі
В налаштуваннях профілю вкажіть:
```json
{
  "proxy": {
    "type": "rotation",
    "proxies": [
      "proxy1:port",
      "proxy2:port",
      "proxy3:port"
    ]
  }
}
```

## Налаштування Twitter ботів

### Створення профілю
1. Відкрийте веб-інтерфейс
2. Перейдіть на вкладку "Profiles"
3. Натисніть "Create Profile"
4. Заповніть дані:
   - Name: назва профілю
   - Type: desktop або mobile
   - Username: email або username для Twitter
   - Password: пароль від акаунту

### Запуск бота
1. Перейдіть на вкладку "Twitter Bot"
2. Виберіть профіль
3. Виберіть тип дії (like, follow, retweet, tweet)
4. Заповніть параметри
5. Натисніть "Start Bot"

## Моніторинг та логування

### Перегляд логів
```bash
# Всі логи
tail -f logs/combined.log

# Помилки
tail -f logs/error.log

# Twitter бот логи
tail -f logs/twitter-bot.log
```

### Статистика
- Веб-інтерфейс: `http://localhost:3000`
- API статистики: `http://localhost:3000/api/stats`
- Health check: `http://localhost:3000/api/health`

## Безпека

### Шифрування
- Всі паролі та конфіденційні дані шифруються
- Використовуйте сильний ENCRYPTION_KEY
- Регулярно змінюйте JWT_SECRET

### Доступ
- Налаштуйте файрвол
- Використовуйте HTTPS в продакшні
- Обмежте доступ до API

### Резервне копіювання
```bash
# Резервне копіювання бази даних
cp data/profiles.db backup/profiles_$(date +%Y%m%d_%H%M%S).db

# Резервне копіювання профілів браузера
tar -czf backup/browser_profiles_$(date +%Y%m%d_%H%M%S).tar.gz data/browser-profiles/
```

## Вирішення проблем

### Проблема: "Cannot find module"
```bash
# Перевстановлення залежностей
rm -rf node_modules package-lock.json
npm install
```

### Проблема: "Port already in use"
```bash
# Знайти процес
lsof -i :3000

# Зупинити процес
kill -9 <PID>

# Або змінити порт в .env
PORT=3001
```

### Проблема: "Browser not found"
```bash
# Перевстановлення браузерів
npx playwright install chromium
```

### Проблема: "Database locked"
```bash
# Перезапуск сервера
npm restart

# Або видалення блокування
rm data/profiles.db-wal data/profiles.db-shm
```

## Підтримка

- Документація: `README.md`
- Приклади API: `examples/api-examples.js`
- Логи: `logs/`
- Issues: GitHub Issues

## Ліцензія

MIT License - дивіться файл `LICENSE` для деталей. 