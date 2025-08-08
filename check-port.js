#!/usr/bin/env node

const { exec } = require('child_process');
const { spawn } = require('child_process');

/**
 * Перевірка та звільнення порту
 */
function checkAndFreePort(port = 3000) {
    console.log(`🔍 Перевірка порту ${port}...`);
    
    const isWindows = process.platform === 'win32';
    const command = isWindows 
        ? `netstat -ano | findstr :${port}`
        : `lsof -ti:${port}`;
    
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.log(`✅ Порт ${port} вільний`);
            startServer();
            return;
        }
        
        if (stdout.trim()) {
            console.log(`⚠️  Порт ${port} зайнятий`);
            
            if (isWindows) {
                // Windows: знаходимо PID та завершуємо процес
                const lines = stdout.trim().split('\n');
                const pids = new Set();
                
                lines.forEach(line => {
                    const parts = line.trim().split(/\s+/);
                    if (parts.length > 4) {
                        pids.add(parts[4]);
                    }
                });
                
                pids.forEach(pid => {
                    console.log(`🛑 Завершення процесу PID: ${pid}`);
                    exec(`taskkill /PID ${pid} /F`, (error) => {
                        if (error) {
                            console.log(`❌ Не вдалося завершити процес ${pid}`);
                        } else {
                            console.log(`✅ Процес ${pid} завершено`);
                        }
                    });
                });
                
                // Чекаємо трохи і запускаємо сервер
                setTimeout(() => {
                    console.log('🚀 Запуск сервера...');
                    startServer();
                }, 2000);
                
            } else {
                // Linux/Mac: завершуємо процеси
                const pids = stdout.trim().split('\n');
                pids.forEach(pid => {
                    console.log(`🛑 Завершення процесу PID: ${pid}`);
                    exec(`kill -9 ${pid}`, (error) => {
                        if (error) {
                            console.log(`❌ Не вдалося завершити процес ${pid}`);
                        } else {
                            console.log(`✅ Процес ${pid} завершено`);
                        }
                    });
                });
                
                setTimeout(() => {
                    console.log('🚀 Запуск сервера...');
                    startServer();
                }, 2000);
            }
        } else {
            console.log(`✅ Порт ${port} вільний`);
            startServer();
        }
    });
}

/**
 * Запуск сервера
 */
function startServer() {
    console.log('🌐 Запуск Advanced Antidetect Browser...');
    
    const server = spawn('node', ['src/index-advanced-pro.js'], { 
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

// Запуск перевірки порту
if (require.main === module) {
    checkAndFreePort(process.env.PORT || 3000);
}

module.exports = { checkAndFreePort, startServer }; 