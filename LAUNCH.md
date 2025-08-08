# 🚀 Інструкції запуску - Advanced Antidetect Browser

## ⚡ Швидкий запуск (рекомендовано)

### 1. Автоматичний запуск
```bash
npm start
```

Цей скрипт автоматично:
- ✅ Перевірить чи встановлені залежності
- ✅ Встановить їх якщо потрібно
- ✅ Перевірить та звільнить порт 3000
- ✅ Запустить сервер
- ✅ Відкриє браузер

### 2. Відкриття в браузері
```
http://localhost:3000
```

## 🔧 Альтернативні способи запуску

### Розробка з автоперезавантаженням
```bash
npm run dev
```

### Прямий запуск сервера
```bash
npm run server
```

### Запуск з перевіркою порту
```bash
node check-port.js
```

### Запуск з іншим портом
```bash
PORT=3001 npm start
```

## 🐛 Вирішення проблем запуску

### Проблема: Порт 3000 зайнятий
```bash
# Автоматичне рішення
npm start

# Ручне рішення (Windows)
netstat -ano | findstr :3000
taskkill /PID <process-id> /F

# Ручне рішення (Linux/Mac)
lsof -ti:3000 | xargs kill -9
```

### Проблема: Залежності не встановлені
```bash
npm install
```

### Проблема: Браузери Playwright не встановлені
```bash
npm run install-browsers
```

### Проблема: Помилки з шляхами
```bash
# Переконайтеся що ви в кореневій папці проекту
cd advanced-antidetect-browser
```

## 📋 Перевірка готовності

### 1. Перевірка Node.js
```bash
node --version  # Має бути 16.0 або вище
npm --version   # Має бути 6.0 або вище
```

### 2. Перевірка залежностей
```bash
ls node_modules  # Папка має існувати
```

### 3. Перевірка файлів
```bash
ls src/index-advanced-pro.js  # Головний файл сервера
ls src/ui/advanced-dashboard.html  # Інтерфейс
```

### 4. Перевірка порту
```bash
# Windows
netstat -an | findstr :3000

# Linux/Mac
lsof -i :3000
```

## 🎯 Після успішного запуску

### Очікувані повідомлення в консолі:
```
🚀 Запуск Advanced Antidetect Browser...

🔍 Перевірка порту 3000...
✅ Порт 3000 вільний
🌐 Запуск Advanced Antidetect Browser...
🚀 Advanced Antidetect Browser Pro Server running on http://localhost:3000
📊 Advanced Dashboard available at http://localhost:3000/advanced-dashboard
🔧 API available at http://localhost:3000/api
📁 Profiles: 0
🌐 Browsers: 0
🛡️ Anti-detection features enabled
🐦 Twitter integration ready
🌍 Proxy management enabled
```

### Що робити далі:
1. **Відкрийте браузер**: `http://localhost:3000`
2. **Створіть профіль**: Перейдіть на вкладку "Профілі"
3. **Додайте проксі**: Перейдіть на вкладку "Проксі"
4. **Створіть браузер**: Перейдіть на вкладку "Браузери"

## 🔄 Перезапуск

### Гарячий перезапуск (розробка)
```bash
npm run dev
```

### Повний перезапуск
```bash
# Зупинка (Ctrl+C)
# Потім
npm start
```

### Примусовий перезапуск
```bash
# Закрити всі процеси Node.js
taskkill /F /IM node.exe  # Windows
pkill -f node             # Linux/Mac

# Потім
npm start
```

## 📊 Моніторинг

### Перевірка статусу сервера
```bash
curl http://localhost:3000/api/status
```

### Перегляд логів
Логи відображаються в консолі в реальному часі.

### Перевірка WebSocket з'єднання
Відкрийте DevTools в браузері і перевірте консоль на помилки WebSocket.

## 🛡️ Безпека

### Рекомендації для продакшену:
1. Використовуйте HTTPS
2. Налаштуйте файрвол
3. Обмежте доступ до API
4. Використовуйте сильні паролі

### Змінні середовища:
```bash
# .env файл
PORT=3000
NODE_ENV=production
LOG_LEVEL=info
```

## 📞 Підтримка

### Якщо нічого не працює:
1. Перевірте Node.js версію
2. Видаліть node_modules і встановіть заново
3. Перевірте логи в консолі
4. Спробуйте інший порт

### Корисні команди для діагностики:
```bash
# Перевірка процесів
ps aux | grep node

# Перевірка портів
netstat -tulpn | grep :3000

# Перевірка файлів
ls -la src/

# Перевірка залежностей
npm list --depth=0
```

---

**🎉 Готово! Ваш Advanced Antidetect Browser запущений і готовий до роботи!** 