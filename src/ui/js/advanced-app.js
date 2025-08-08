// Глобальні змінні
let socket;
let profiles = [];
let browsers = [];
let proxies = [];
let activeSessions = [];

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
        updateProfileSelects();
    });
    
    socket.on('browsers-list', (browsersList) => {
        browsers = browsersList;
        renderBrowsers();
        updateBrowserSelects();
    });
    
    socket.on('proxies-list', (proxiesList) => {
        proxies = proxiesList;
        renderProxies();
        updateProxySelects();
    });
    
    socket.on('profile-created', (profile) => {
        showNotification('Profile created successfully!', 'success');
        loadProfiles();
    });
    
    socket.on('browser-created', (browser) => {
        showNotification('Browser created successfully!', 'success');
        loadBrowsers();
    });
    
    socket.on('proxy-added', (proxy) => {
        showNotification('Proxy added successfully!', 'success');
        loadProxies();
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
    
    // Browser management
    document.getElementById('createBrowserBtn').addEventListener('click', showCreateBrowserModal);
    document.getElementById('closeBrowserModal').addEventListener('click', hideCreateBrowserModal);
    document.getElementById('cancelBrowser').addEventListener('click', hideCreateBrowserModal);
    document.getElementById('browserForm').addEventListener('submit', createBrowser);
    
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
    
    // Modal close on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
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
        case 'browsers':
            loadBrowsers();
            break;
        case 'profiles':
            loadProfiles();
            break;
        case 'proxies':
            loadProxies();
            break;
        case 'twitter':
            loadBotStatus();
            break;
        case 'logs':
            loadLogs();
            break;
    }
}

// Завантаження початкових даних
function loadInitialData() {
    loadProfiles();
    loadBrowsers();
    loadProxies();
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

// === BROWSER MANAGEMENT ===

// Завантаження браузерів
function loadBrowsers() {
    socket.emit('get-browsers');
}

// Відображення браузерів
function renderBrowsers() {
    const grid = document.getElementById('browsersGrid');
    grid.innerHTML = '';
    
    if (browsers.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-globe text-4xl text-gray-300 mb-4"></i>
                <p class="text-gray-500 text-lg">No browsers running</p>
                <p class="text-gray-400 text-sm">Create your first browser to get started</p>
            </div>
        `;
        return;
    }
    
    browsers.forEach(browser => {
        const browserCard = document.createElement('div');
        browserCard.className = 'browser-window card-hover';
        browserCard.innerHTML = `
            <div class="browser-header">
                <div class="flex items-center space-x-2">
                    <div class="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div class="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div class="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <div class="flex-1 text-center">
                    <span class="text-sm font-medium text-gray-700">${browser.profile.name}</span>
                </div>
                <div class="flex items-center space-x-2">
                    ${browser.proxy ? '<span class="proxy-badge">PROXY</span>' : ''}
                    <span class="user-agent-badge">${browser.profile.type.toUpperCase()}</span>
                </div>
            </div>
            <div class="browser-content">
                <div class="text-center">
                    <i class="fas fa-globe text-3xl text-gray-300 mb-2"></i>
                    <p class="text-sm text-gray-500">Browser ${browser.id.substring(0, 8)}</p>
                    <p class="text-xs text-gray-400 mt-1">${browser.status}</p>
                </div>
            </div>
            <div class="p-4 bg-white border-t">
                <div class="flex justify-between items-center">
                    <div class="text-sm text-gray-600">
                        <div>Profile: ${browser.profile.name}</div>
                        <div>Created: ${new Date(browser.createdAt).toLocaleTimeString()}</div>
                    </div>
                    <div class="flex space-x-2">
                        <button onclick="openBrowser('${browser.id}')" class="btn-success">
                            <i class="fas fa-external-link-alt"></i>
                        </button>
                        <button onclick="closeBrowser('${browser.id}')" class="btn-danger">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(browserCard);
    });
}

// Оновлення селектів браузерів
function updateBrowserSelects() {
    const selects = ['botBrowser'];
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Browser</option>';
            browsers.forEach(browser => {
                const option = document.createElement('option');
                option.value = browser.id;
                option.textContent = `${browser.profile.name} (${browser.id.substring(0, 8)})`;
                select.appendChild(option);
            });
        }
    });
}

// Показ модального вікна створення браузера
function showCreateBrowserModal() {
    document.getElementById('createBrowserModal').style.display = 'block';
    updateProfileSelects();
    updateProxySelects();
}

// Приховування модального вікна створення браузера
function hideCreateBrowserModal() {
    document.getElementById('createBrowserModal').style.display = 'none';
    document.getElementById('browserForm').reset();
}

// Створення браузера
function createBrowser(e) {
    e.preventDefault();
    
    const formData = {
        profileId: document.getElementById('browserProfile').value,
        proxyId: document.getElementById('browserProxy').value || null,
        userAgent: document.getElementById('browserUserAgent').value || null,
        viewport: {
            width: parseInt(document.getElementById('browserWidth').value),
            height: parseInt(document.getElementById('browserHeight').value)
        },
        settings: {
            headless: document.getElementById('browserHeadless').checked,
            incognito: document.getElementById('browserIncognito').checked,
            antiDetect: document.getElementById('browserAntiDetect').checked
        }
    };
    
    socket.emit('create-browser', formData);
    hideCreateBrowserModal();
}

// Відкриття браузера
function openBrowser(browserId) {
    window.open(`/browser/${browserId}`, '_blank');
}

// Закриття браузера
function closeBrowser(browserId) {
    if (confirm('Are you sure you want to close this browser?')) {
        socket.emit('close-browser', browserId);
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
                        <div class="text-sm text-gray-500">${profile.platform || 'Unknown'}</div>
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
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div class="max-w-xs truncate" title="${profile.userAgent || 'Default'}">
                    ${profile.userAgent || 'Default'}
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Active
                </span>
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

// Оновлення селектів профілів
function updateProfileSelects() {
    const selects = ['browserProfile'];
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Profile</option>';
            profiles.forEach(profile => {
                const option = document.createElement('option');
                option.value = profile.id;
                option.textContent = `${profile.name} (${profile.type})`;
                select.appendChild(option);
            });
        }
    });
}

// Показ модального вікна створення профілю
function showCreateProfileModal() {
    document.getElementById('createProfileModal').style.display = 'block';
}

// Приховування модального вікна створення профілю
function hideCreateProfileModal() {
    document.getElementById('createProfileModal').style.display = 'none';
    document.getElementById('profileForm').reset();
}

// Створення профілю
function createProfile(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('profileName').value,
        type: document.getElementById('profileType').value,
        userAgent: document.getElementById('profileUserAgent').value || null,
        platform: document.getElementById('profilePlatform').value,
        language: document.getElementById('profileLanguage').value,
        timezone: document.getElementById('profileTimezone').value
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
        document.getElementById('profileUserAgent').value = profile.userAgent || '';
        document.getElementById('profilePlatform').value = profile.platform || 'windows';
        document.getElementById('profileLanguage').value = profile.language || 'en-US';
        document.getElementById('profileTimezone').value = profile.timezone || 'America/New_York';
        
        showCreateProfileModal();
    }
}

// Видалення профілю
function deleteProfile(profileId) {
    if (confirm('Are you sure you want to delete this profile?')) {
        socket.emit('delete-profile', profileId);
    }
}

// === PROXY MANAGEMENT ===

// Завантаження проксі
function loadProxies() {
    socket.emit('get-proxies');
}

// Відображення проксі
function renderProxies() {
    const tbody = document.getElementById('proxiesTable');
    tbody.innerHTML = '';
    
    proxies.forEach(proxy => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${proxy.host}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${proxy.port}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    proxy.type === 'http' ? 'bg-blue-100 text-blue-800' : 
                    proxy.type === 'https' ? 'bg-green-100 text-green-800' :
                    proxy.type === 'socks4' ? 'bg-purple-100 text-purple-800' : 'bg-orange-100 text-orange-800'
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
                <button onclick="testProxy('${proxy.id}')" class="text-blue-600 hover:text-blue-900 mr-3">
                    <i class="fas fa-vial"></i>
                </button>
                <button onclick="deleteProxy('${proxy.id}')" class="text-red-600 hover:text-red-900">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Оновлення селектів проксі
function updateProxySelects() {
    const selects = ['browserProxy'];
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">No Proxy</option>';
            proxies.forEach(proxy => {
                const option = document.createElement('option');
                option.value = proxy.id;
                option.textContent = `${proxy.host}:${proxy.port} (${proxy.type.toUpperCase()})`;
                select.appendChild(option);
            });
        }
    });
}

// Показ модального вікна додавання проксі
function showAddProxyModal() {
    document.getElementById('addProxyModal').style.display = 'block';
}

// Приховування модального вікна додавання проксі
function hideAddProxyModal() {
    document.getElementById('addProxyModal').style.display = 'none';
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
        password: document.getElementById('proxyPassword').value || null,
        country: document.getElementById('proxyCountry').value
    };
    
    socket.emit('add-proxy', formData);
    hideAddProxyModal();
}

// Тестування проксі
function testProxy(proxyId) {
    socket.emit('test-proxy', proxyId);
    showNotification('Testing proxy...', 'info');
}

// Видалення проксі
function deleteProxy(proxyId) {
    if (confirm('Are you sure you want to delete this proxy?')) {
        socket.emit('delete-proxy', proxyId);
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
                <button onclick="stopBot('${session.id}')" class="btn-danger">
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
                    <label class="form-label">Tweet URL</label>
                    <input type="url" id="tweetUrl" class="form-input" placeholder="https://twitter.com/..." required>
                </div>
            `;
            break;
        case 'follow':
            container.innerHTML = `
                <div>
                    <label class="form-label">Username</label>
                    <input type="text" id="username" class="form-input" placeholder="username" required>
                </div>
            `;
            break;
        case 'retweet':
            container.innerHTML = `
                <div>
                    <label class="form-label">Tweet URL</label>
                    <input type="url" id="tweetUrl" class="form-input" placeholder="https://twitter.com/..." required>
                </div>
            `;
            break;
        case 'tweet':
            container.innerHTML = `
                <div>
                    <label class="form-label">Content</label>
                    <textarea id="content" class="form-input" rows="3" placeholder="Enter your tweet content..." required></textarea>
                </div>
            `;
            break;
        case 'scroll':
            container.innerHTML = `
                <div>
                    <label class="form-label">Duration (seconds)</label>
                    <input type="number" id="duration" class="form-input" value="30" min="10" max="300" required>
                </div>
            `;
            break;
    }
}

// Запуск бота
function startBot(e) {
    e.preventDefault();
    
    const browserId = document.getElementById('botBrowser').value;
    const actionType = document.getElementById('actionType').value;
    
    if (!browserId) {
        showNotification('Please select a browser', 'error');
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
        browserId,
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

// === LOGS MANAGEMENT ===

// Завантаження логів
function loadLogs() {
    socket.emit('get-logs');
}

// Очищення логів
function clearLogs() {
    if (confirm('Are you sure you want to clear all logs?')) {
        socket.emit('clear-logs');
        document.getElementById('logsContainer').innerHTML = '';
        showNotification('Logs cleared', 'info');
    }
}

// === STATISTICS ===

// Завантаження статистики
function loadStats() {
    socket.emit('get-stats');
}

// Оновлення статистики
function updateStats(data) {
    if (data) {
        document.getElementById('activeProfiles').textContent = data.profiles || 0;
        document.getElementById('activeBrowsers').textContent = data.browsers || 0;
        document.getElementById('activeProxies').textContent = data.proxies || 0;
        document.getElementById('botSessions').textContent = data.sessions || 0;
    }
}

// === UTILITIES ===

// Показ повідомлень
function showNotification(message, type = 'info') {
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
    loadBrowsers();
    loadProxies();
    loadBotStatus();
    loadStats();
    showNotification('Data refreshed', 'info');
}

// Глобальні функції для використання в HTML
window.editProfile = editProfile;
window.deleteProfile = deleteProfile;
window.openBrowser = openBrowser;
window.closeBrowser = closeBrowser;
window.testProxy = testProxy;
window.deleteProxy = deleteProxy;
window.stopBot = stopBot; 