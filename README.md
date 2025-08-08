# Antidetect Browser with Twitter Bot Control Panel

Розширений антидетект-браузер з системою керування профілями та панеллю керування ботами для X (Twitter).

## Основні функції

### 🔒 Антидетект-функції
- **Fingerprint Management**: Керування User-Agent, Canvas, WebGL, AudioContext, WebRTC
- **WebDriver Detection Bypass**: Приховування автоматизації
- **Realistic Mouse Movements**: Емуляція справжніх рухів миші через ghost-cursor
- **Profile Rotation**: Автоматична ротація профілів
- **Proxy Support**: Підтримка SOCKS5/HTTP проксі

### 👤 Профілі та сесії
- **Profile Manager**: Збереження LocalStorage, cookies, налаштувань
- **Session Management**: Керування множинними сесіями
- **Mobile/Desktop Agents**: Підтримка різних типів агентів
- **Auto Login**: Автоматичний вхід в акаунти

### 🤖 Twitter Bot Panel
- **Parallel Sessions**: Запуск десятків паралельних сесій
- **Activity Automation**: Лайки, фолови, ретвіти, постинг
- **Account Management**: Керування множинними акаунтами
- **API Integration**: REST API для зовнішнього керування

## Встановлення

```bash
npm install
```

## Запуск

```bash
# Розробка
npm run dev

# Продакшн
npm start
```

## Структура проекту

```
src/
├── core/           # Основний функціонал браузера
├── profiles/       # Керування профілями
├── fingerprint/    # Антидетект-функції
├── twitter/        # Twitter бот функції
├── api/           # REST API
├── ui/            # Веб-інтерфейс
└── utils/         # Допоміжні функції
```

## Конфігурація

Створіть файл `.env` з налаштуваннями:

```env
PORT=3000
DB_PATH=./data/profiles.db
PROXY_LIST=proxy1:port,proxy2:port
TWITTER_API_KEY=your_api_key
JWT_SECRET=your_jwt_secret
```

## API Endpoints

### Профілі
- `GET /api/profiles` - Список профілів
- `POST /api/profiles` - Створити профіль
- `PUT /api/profiles/:id` - Оновити профіль
- `DELETE /api/profiles/:id` - Видалити профіль

### Twitter Bot
- `POST /api/twitter/login` - Вхід в акаунт
- `POST /api/twitter/like` - Лайк твіту
- `POST /api/twitter/follow` - Підписатися
- `POST /api/twitter/retweet` - Ретвіт
- `POST /api/twitter/tweet` - Опублікувати твіт

## Безпека

- Шифрування профілів
- JWT аутентифікація
- Rate limiting
- Proxy ротація
- User-Agent ротація

## Ліцензія

MIT 