// Глобальні змінні
let socket;
let profiles = [];
let activeSessions = [];
let logs = [];

// Ініціалізація додатку
document.addEventListener('DOMContentLoaded', function() {
    initializeSocket();
    setupEventListeners();
    loadInitialData();
    startAutoRefresh();
});

// Ініціалізація WebSocket з'єднання
function initializeSocket() {
    socket = io();
    
    socket.on('connect', () => {
        console.log('Connected to server');
        updateConnectionStatus(true);
    });
    
    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        updateConnectionStatus(false);
    });
    
    // Обробка подій від сервера
    socket.on('profiles-list', (profilesList) => {
        profiles = profilesList;
        renderProfiles();
        updateProfileSelect();
    });
    
    socket.on('profile-created', (profile) => {
        showNotification('Profile created successfully!', 'success');
        loadProfiles();
    });
    
    socket.on('bot-started', (data) => {
        showNotification(`Bot started with session ID: ${data.sessionId}`, 'success');
        loadBotStatus();
    });
    
    socket.on('bot-stopped', (data) => {
        showNotification(`Bot stopped: ${data.sessionId}`, 'info');
        loadBotStatus();
    });
    
    socket.on('bot-status', (status) => {
        activeSessions = status;
        renderActiveSessions();
        updateStats();
    });
    
    socket.on('profiles-updated', () => {
        loadProfiles();
    });
    
    socket.on('bot-status-updated', () => {
        loadBotStatus();
    });
    
    socket.on('error', (error) => {
        showNotification(error.message, 'error');
    });
}

// Налаштування обробників подій
function setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });
    
    // Profile management
    document.getElementById('createProfileBtn').addEventListener('click', showCreateProfileModal);
    document.getElementById('closeProfileModal').addEventListener('click', hideCreateProfileModal);
    document.getElementById('cancelProfile').addEventListener('click', hideCreateProfileModal);
    document.getElementById('profileForm').addEventListener('submit', createProfile);
    
    // Proxy management
    document.getElementById('addProxyBtn').addEventListener('click', showAddProxyModal);
    document.getElementById('closeProxyModal').addEventListener('click', hideAddProxyModal);
    document.getElementById('cancelProxy').addEventListener('click', hideAddProxyModal);
    document.getElementById('proxyForm').addEventListener('submit', addProxy);
    
    // Bot control
    document.getElementById('botForm').addEventListener('submit', startBot);
    document.getElementById('actionType').addEventListener('change', updateActionParams);
    
    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', refreshData);
    
    // Clear logs
    document.getElementById('clearLogsBtn').addEventListener('click', clearLogs);
}

// Переключення між вкладками
function switchTab(tabName) {
    // Оновлення активних класів
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active', 'border-blue-500', 'text-blue-600');
        btn.classList.add('border-transparent', 'text-gray-500');
    });
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active', 'border-blue-500', 'text-blue-600');
    document.querySelector(`[data-tab="${tabName}"]`).classList.remove('border-transparent', 'text-gray-500');
    
    // Показ відповідного контенту
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    
    // Завантаження даних для вкладки
    switch(tabName) {
        case 'profiles':
            loadProfiles();
            break;
        case 'twitter':
            loadBotStatus();
            break;
        case 'proxies':
            loadProxies();
            break;
        case 'logs':
            loadLogs();
            break;
    }
}

// Завантаження початкових даних
function loadInitialData() {
    loadProfiles();
    loadBotStatus();
    loadStats();
}

// Автоматичне оновлення
function startAutoRefresh() {
    setInterval(() => {
        loadStats();
        if (document.getElementById('twitter').classList.contains('active')) {
            loadBotStatus();
        }
    }, 10000); // Оновлення кожні 10 секунд
}

// Оновлення статусу з'єднання
function updateConnectionStatus(connected) {
    const statusIndicator = document.querySelector('.status-indicator');
    const statusText = document.querySelector('.status-indicator + span');
    
    if (connected) {
        statusIndicator.classList.remove('status-inactive');
        statusIndicator.classList.add('status-active');
        statusText.textContent = 'System Online';
    } else {
        statusIndicator.classList.remove('status-active');
        statusIndicator.classList.add('status-inactive');
        statusText.textContent = 'System Offline';
    }
}

// === PROFILE MANAGEMENT ===

// Завантаження профілів
function loadProfiles() {
    socket.emit('get-profiles');
}

// Відображення профілів
function renderProfiles() {
    const tbody = document.getElementById('profilesTable');
    tbody.innerHTML = '';
    
    profiles.forEach(profile => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                        <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <i class="fas fa-user text-gray-600"></i>
                        </div>
                    </div>
                    <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">${profile.name}</div>
                        <div class="text-sm text-gray-500">${profile.username}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    profile.type === 'desktop' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                }">
                    ${profile.type}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Active
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${new Date(profile.createdAt).toLocaleDateString()}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button onclick="editProfile('${profile.id}')" class="text-indigo-600 hover:text-indigo-900 mr-3">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteProfile('${profile.id}')" class="text-red-600 hover:text-red-900">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Оновлення селекту профілів
function updateProfileSelect() {
    const select = document.getElementById('botProfile');
    select.innerHTML = '<option value="">Select Profile</option>';
    
    profiles.forEach(profile => {
        const option = document.createElement('option');
        option.value = profile.id;
        option.textContent = `${profile.name} (${profile.type})`;
        select.appendChild(option);
    });
}

// Показ модального вікна створення профілю
function showCreateProfileModal() {
    document.getElementById('createProfileModal').classList.remove('hidden');
}

// Приховування модального вікна створення профілю
function hideCreateProfileModal() {
    document.getElementById('createProfileModal').classList.add('hidden');
    document.getElementById('profileForm').reset();
}

// Створення профілю
function createProfile(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('profileName').value,
        type: document.getElementById('profileType').value,
        username: document.getElementById('profileUsername').value,
        password: document.getElementById('profilePassword').value
    };
    
    socket.emit('create-profile', formData);
    hideCreateProfileModal();
}

// Редагування профілю
function editProfile(profileId) {
    const profile = profiles.find(p => p.id === profileId);
    if (profile) {
        // Заповнення форми даними профілю
        document.getElementById('profileName').value = profile.name;
        document.getElementById('profileType').value = profile.type;
        document.getElementById('profileUsername').value = profile.username;
        
        showCreateProfileModal();
    }
}

// Видалення профілю
function deleteProfile(profileId) {
    if (confirm('Are you sure you want to delete this profile?')) {
        fetch(`/api/profiles/${profileId}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            showNotification('Profile deleted successfully!', 'success');
            loadProfiles();
        })
        .catch(error => {
            showNotification('Failed to delete profile', 'error');
        });
    }
}

// === TWITTER BOT MANAGEMENT ===

// Завантаження статусу ботів
function loadBotStatus() {
    socket.emit('get-bot-status');
}

// Відображення активних сесій
function renderActiveSessions() {
    const container = document.getElementById('activeSessions');
    container.innerHTML = '';
    
    if (activeSessions.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">No active sessions</p>';
        return;
    }
    
    activeSessions.forEach(session => {
        const sessionCard = document.createElement('div');
        sessionCard.className = 'bg-gray-50 rounded-lg p-4 border';
        sessionCard.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h4 class="font-medium text-gray-900">${session.profileName}</h4>
                    <p class="text-sm text-gray-500">Session: ${session.id.substring(0, 8)}...</p>
                </div>
                <span class="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Active
                </span>
            </div>
            <div class="grid grid-cols-2 gap-2 text-sm">
                <div>
                    <span class="text-gray-600">Likes:</span>
                    <span class="font-medium">${session.stats.likes}</span>
                </div>
                <div>
                    <span class="text-gray-600">Follows:</span>
                    <span class="font-medium">${session.stats.follows}</span>
                </div>
                <div>
                    <span class="text-gray-600">Retweets:</span>
                    <span class="font-medium">${session.stats.retweets}</span>
                </div>
                <div>
                    <span class="text-gray-600">Tweets:</span>
                    <span class="font-medium">${session.stats.tweets}</span>
                </div>
            </div>
            <div class="mt-3 flex justify-end">
                <button onclick="stopBot('${session.id}')" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm">
                    Stop
                </button>
            </div>
        `;
        container.appendChild(sessionCard);
    });
}

// Оновлення параметрів дії
function updateActionParams() {
    const actionType = document.getElementById('actionType').value;
    const container = document.getElementById('actionParams');
    container.innerHTML = '';
    
    switch(actionType) {
        case 'like':
            container.innerHTML = `
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Tweet URL</label>
                    <input type="url" id="tweetUrl" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://twitter.com/..." required>
                </div>
            `;
            break;
        case 'follow':
            container.innerHTML = `
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Username</label>
                    <input type="text" id="username" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="username" required>
                </div>
            `;
            break;
        case 'retweet':
            container.innerHTML = `
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Tweet URL</label>
                    <input type="url" id="tweetUrl" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://twitter.com/..." required>
                </div>
            `;
            break;
        case 'tweet':
            container.innerHTML = `
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Content</label>
                    <textarea id="content" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" rows="3" placeholder="Enter your tweet content..." required></textarea>
                </div>
            `;
            break;
        case 'scroll':
            container.innerHTML = `
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Duration (seconds)</label>
                    <input type="number" id="duration" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value="30" min="10" max="300" required>
                </div>
            `;
            break;
    }
}

// Запуск бота
function startBot(e) {
    e.preventDefault();
    
    const profileId = document.getElementById('botProfile').value;
    const actionType = document.getElementById('actionType').value;
    
    if (!profileId) {
        showNotification('Please select a profile', 'error');
        return;
    }
    
    let action = { type: actionType };
    
    switch(actionType) {
        case 'like':
        case 'retweet':
            action.tweetUrl = document.getElementById('tweetUrl').value;
            break;
        case 'follow':
            action.username = document.getElementById('username').value;
            break;
        case 'tweet':
            action.content = document.getElementById('content').value;
            break;
        case 'scroll':
            action.duration = parseInt(document.getElementById('duration').value) * 1000;
            break;
    }
    
    const config = {
        profileId,
        actions: [action],
        settings: {
            delayBetweenActions: 5000,
            maxActionsPerSession: 10,
            randomizeDelays: true
        }
    };
    
    socket.emit('start-twitter-bot', config);
}

// Зупинка бота
function stopBot(sessionId) {
    if (confirm('Are you sure you want to stop this bot?')) {
        socket.emit('stop-twitter-bot', sessionId);
    }
}

// === PROXY MANAGEMENT ===

// Завантаження проксі
function loadProxies() {
    fetch('/api/proxies')
        .then(response => response.json())
        .then(data => {
            renderProxies(data);
        })
        .catch(error => {
            showNotification('Failed to load proxies', 'error');
        });
}

// Відображення проксі
function renderProxies(proxies) {
    const tbody = document.getElementById('proxiesTable');
    tbody.innerHTML = '';
    
    proxies.forEach(proxy => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proxy.host}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${proxy.port}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    proxy.type === 'http' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                }">
                    ${proxy.type.toUpperCase()}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Active
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button onclick="deleteProxy(${proxy.id})" class="text-red-600 hover:text-red-900">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Показ модального вікна додавання проксі
function showAddProxyModal() {
    document.getElementById('addProxyModal').classList.remove('hidden');
}

// Приховування модального вікна додавання проксі
function hideAddProxyModal() {
    document.getElementById('addProxyModal').classList.add('hidden');
    document.getElementById('proxyForm').reset();
}

// Додавання проксі
function addProxy(e) {
    e.preventDefault();
    
    const formData = {
        host: document.getElementById('proxyHost').value,
        port: parseInt(document.getElementById('proxyPort').value),
        type: document.getElementById('proxyType').value,
        username: document.getElementById('proxyUsername').value || null,
        password: document.getElementById('proxyPassword').value || null
    };
    
    fetch('/api/proxies', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        showNotification('Proxy added successfully!', 'success');
        hideAddProxyModal();
        loadProxies();
    })
    .catch(error => {
        showNotification('Failed to add proxy', 'error');
    });
}

// Видалення проксі
function deleteProxy(proxyId) {
    if (confirm('Are you sure you want to delete this proxy?')) {
        fetch(`/api/proxies/${proxyId}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            showNotification('Proxy deleted successfully!', 'success');
            loadProxies();
        })
        .catch(error => {
            showNotification('Failed to delete proxy', 'error');
        });
    }
}

// === LOGS MANAGEMENT ===

// Завантаження логів
function loadLogs() {
    // В реальному додатку тут буде запит до API для отримання логів
    // Поки що показуємо заглушку
    const container = document.getElementById('logsContainer');
    container.innerHTML = `
        <div class="text-green-400">
            <div>[2024-01-15 10:30:15] INFO: Server started successfully</div>
            <div>[2024-01-15 10:30:16] INFO: Profile created: test-profile-1</div>
            <div>[2024-01-15 10:30:20] INFO: Bot session started: session-123</div>
            <div>[2024-01-15 10:30:25] INFO: Tweet liked successfully</div>
            <div>[2024-01-15 10:30:30] INFO: User followed: @example_user</div>
        </div>
    `;
}

// Очищення логів
function clearLogs() {
    if (confirm('Are you sure you want to clear all logs?')) {
        document.getElementById('logsContainer').innerHTML = '';
        showNotification('Logs cleared', 'info');
    }
}

// === STATISTICS ===

// Завантаження статистики
function loadStats() {
    fetch('/api/stats')
        .then(response => response.json())
        .then(data => {
            updateStats(data);
        })
        .catch(error => {
            console.error('Failed to load stats:', error);
        });
}

// Оновлення статистики
function updateStats(data) {
    if (data.browser) {
        document.getElementById('activeProfiles').textContent = data.browser.activeBrowsers;
    }
    
    if (data.twitter) {
        document.getElementById('activeBots').textContent = data.twitter.activeSessions;
        document.getElementById('totalLikes').textContent = data.twitter.totalStats?.likes || 0;
        document.getElementById('totalFollows').textContent = data.twitter.totalStats?.follows || 0;
    }
}

// === UTILITIES ===

// Показ повідомлень
function showNotification(message, type = 'info') {
    // Створення елемента повідомлення
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 translate-x-full`;
    
    let bgColor, textColor, icon;
    switch(type) {
        case 'success':
            bgColor = 'bg-green-500';
            textColor = 'text-white';
            icon = 'fas fa-check';
            break;
        case 'error':
            bgColor = 'bg-red-500';
            textColor = 'text-white';
            icon = 'fas fa-exclamation-triangle';
            break;
        case 'warning':
            bgColor = 'bg-yellow-500';
            textColor = 'text-white';
            icon = 'fas fa-exclamation-circle';
            break;
        default:
            bgColor = 'bg-blue-500';
            textColor = 'text-white';
            icon = 'fas fa-info-circle';
    }
    
    notification.className += ` ${bgColor} ${textColor}`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="${icon} mr-2"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-auto text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Анімація появи
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Автоматичне видалення через 5 секунд
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

// Оновлення даних
function refreshData() {
    loadProfiles();
    loadBotStatus();
    loadStats();
    showNotification('Data refreshed', 'info');
}

// Глобальні функції для використання в HTML
window.editProfile = editProfile;
window.deleteProfile = deleteProfile;
window.stopBot = stopBot;
window.deleteProxy = deleteProxy; 