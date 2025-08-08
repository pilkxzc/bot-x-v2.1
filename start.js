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
    try {
        const { checkAndFreePort } = require('./check-port');
        checkAndFreePort(process.env.PORT || 3000);
    } catch (error) {
        console.log('⚠️  Не вдалося імпортувати check-port, запускаємо сервер напряму...');
        directStartServer();
    }
}

function directStartServer() {
    console.log('🌐 Запуск Advanced Antidetect Browser...');
    
    const server = spawn('node', ['src/main.js'], { 
        stdio: 'inherit',
        env: { ...process.env, PORT: '3000' }
    });
    
    server.on('error', (error) => {
        console.error('❌ Помилка запуску сервера:', error.message);
    });
    
    server.on('close', (code) => {
        if (code !== 0) {
            console.log(`\n❌ Сервер зупинився з кодом: ${code}`);
        }
    });
    
    // Обробка сигналів для коректного завершення
    process.on('SIGINT', () => {
        console.log('\n🛑 Зупинка сервера...');
        server.kill('SIGINT');
        process.exit(0);
    });
    
    process.on('SIGTERM', () => {
        console.log('\n🛑 Зупинка сервера...');
        server.kill('SIGTERM');
        process.exit(0);
    });
} 