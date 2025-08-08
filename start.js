#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Запуск Advanced Antidetect Browser...\n');

// Перевірка чи встановлені залежності
if (!fs.existsSync('node_modules')) {
    console.log('📦 Встановлення залежностей...');
    const install = spawn('npm', ['install'], { stdio: 'inherit' });
    
    install.on('close', (code) => {
        if (code === 0) {
            console.log('✅ Залежності встановлено!');
            startServer();
        } else {
            console.error('❌ Помилка встановлення залежностей');
            process.exit(1);
        }
    });
} else {
    startServer();
}

function startServer() {
    console.log('🌐 Запуск сервера...');
    
    // Використовуємо утиліту для перевірки порту
    const { checkAndFreePort } = require('./check-port');
    checkAndFreePort(process.env.PORT || 3000);
} 