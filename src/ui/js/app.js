// Глобальні змінні
let socket;
let profiles = [];
let quantumProfiles = [];
let activeSessions = [];
let logs = [];

// Ініціалізація додатку
document.addEventListener('DOMContentLoaded', function() {
    try {
        console.log('App.js: DOM loaded, initializing...');
        initializeSocket();
        setupEventListeners();
        loadInitialData();
        startAutoRefresh();
        console.log('App.js: Initialization complete');
    } catch (error) {
        console.error('App.js: Error during initialization:', error);
    }
});

// Ініціалізація WebSocket з'єднання
function initializeSocket() {
    try {
        console.log('App.js: Initializing socket...');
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
        });
        
        socket.on('profiles-updated', () => {
            loadProfiles();
        });
        
        socket.on('bot-status-updated', () => {
            loadBotStatus();
        });
        
        socket.on('stats-updated', (stats) => {
            updateStats(stats);
        });
        
        // Quantum profile events
        socket.on('quantum-profiles-list', (profilesList) => {
            quantumProfiles = profilesList;
            renderQuantumProfiles();
            updateQuantumProfileSelect();
        });
        
        socket.on('quantum-profile-created', (profile) => {
            showNotification('Quantum profile created successfully!', 'success');
            loadQuantumProfiles();
        });
        
        socket.on('quantum-profiles-updated', () => {
            loadQuantumProfiles();
        });
        
        socket.on('error', (error) => {
            showNotification(error.message, 'error');
        });
    } catch (error) {
        console.error('App.js: Error initializing socket:', error);
    }
}

// Налаштування обробників подій
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            console.log('Tab button clicked:', e.target.dataset.tab);
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });
    
    // Profile management
    const createProfileBtn = document.getElementById('createProfileBtn');
    if (createProfileBtn) {
        createProfileBtn.addEventListener('click', () => {
            console.log('Create profile button clicked');
            showCreateProfileModal();
        });
    } else {
        console.error('createProfileBtn not found');
    }
    
    const closeProfileModal = document.getElementById('closeProfileModal');
    if (closeProfileModal) {
        closeProfileModal.addEventListener('click', () => {
            console.log('Close profile modal clicked');
            hideCreateProfileModal();
        });
    } else {
        console.error('closeProfileModal not found');
    }
    
    const cancelProfile = document.getElementById('cancelProfile');
    if (cancelProfile) {
        cancelProfile.addEventListener('click', () => {
            console.log('Cancel profile clicked');
            hideCreateProfileModal();
        });
    } else {
        console.error('cancelProfile not found');
    }
    
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            console.log('Profile form submitted');
            createProfile(e);
        });
    } else {
        console.error('profileForm not found');
    }
    
    // Proxy management
    const deleteAllProxiesBtn = document.getElementById('deleteAllProxiesBtn');
    if (deleteAllProxiesBtn) {
        deleteAllProxiesBtn.addEventListener('click', () => {
            console.log('Delete all proxies button clicked');
            deleteAllProxies();
        });
    } else {
        console.error('deleteAllProxiesBtn not found');
    }
    
    const addProxyBtn = document.getElementById('addProxyBtn');
    if (addProxyBtn) {
        addProxyBtn.addEventListener('click', () => {
            console.log('Add proxy button clicked');
            showAddProxyModal();
        });
    } else {
        console.error('addProxyBtn not found');
    }
    
    const closeProxyModal = document.getElementById('closeProxyModal');
    if (closeProxyModal) {
        closeProxyModal.addEventListener('click', () => {
            console.log('Close proxy modal clicked');
            hideAddProxyModal();
        });
    } else {
        console.error('closeProxyModal not found');
    }
    
    const cancelProxy = document.getElementById('cancelProxy');
    if (cancelProxy) {
        cancelProxy.addEventListener('click', () => {
            console.log('Cancel proxy clicked');
            hideAddProxyModal();
        });
    } else {
        console.error('cancelProxy not found');
    }
    
    const proxyForm = document.getElementById('proxyForm');
    if (proxyForm) {
        proxyForm.addEventListener('submit', (e) => {
            console.log('Proxy form submitted');
            addProxy(e);
        });
    } else {
        console.error('proxyForm not found');
    }
    
    // Additional proxy management buttons
    const bulkAddProxiesBtn = document.getElementById('bulkAddProxiesBtn');
    if (bulkAddProxiesBtn) {
        bulkAddProxiesBtn.addEventListener('click', () => {
            console.log('Bulk add proxies button clicked');
            showBulkAddProxiesModal();
        });
    } else {
        console.error('bulkAddProxiesBtn not found');
    }
    
    const importProxiesBtn = document.getElementById('importProxiesBtn');
    if (importProxiesBtn) {
        importProxiesBtn.addEventListener('click', () => {
            console.log('Import proxies button clicked');
            importProxies();
        });
    } else {
        console.error('importProxiesBtn not found');
    }
    
    const exportProxiesBtn = document.getElementById('exportProxiesBtn');
    if (exportProxiesBtn) {
        exportProxiesBtn.addEventListener('click', () => {
            console.log('Export proxies button clicked');
            exportProxies();
        });
    } else {
        console.error('exportProxiesBtn not found');
    }
    
    const testAllProxiesBtn = document.getElementById('testAllProxiesBtn');
    if (testAllProxiesBtn) {
        testAllProxiesBtn.addEventListener('click', () => {
            console.log('Test all proxies button clicked');
            testAllProxies();
        });
    } else {
        console.error('testAllProxiesBtn not found');
    }
    
    const cleanupProxiesBtn = document.getElementById('cleanupProxiesBtn');
    if (cleanupProxiesBtn) {
        cleanupProxiesBtn.addEventListener('click', () => {
            console.log('Cleanup proxies button clicked');
            cleanupProxies();
        });
    } else {
        console.error('cleanupProxiesBtn not found');
    }
    
    const bulkDeleteProxiesBtn = document.getElementById('bulkDeleteProxiesBtn');
    if (bulkDeleteProxiesBtn) {
        bulkDeleteProxiesBtn.addEventListener('click', () => {
            console.log('Bulk delete proxies button clicked');
            bulkDeleteProxies();
        });
    } else {
        console.error('bulkDeleteProxiesBtn not found');
    }
    
    const bulkTestProxiesBtn = document.getElementById('bulkTestProxiesBtn');
    if (bulkTestProxiesBtn) {
        bulkTestProxiesBtn.addEventListener('click', () => {
            console.log('Bulk test proxies button clicked');
            bulkTestProxies();
        });
    } else {
        console.error('bulkTestProxiesBtn not found');
    }
    
    const selectAllProxies = document.getElementById('selectAllProxies');
    if (selectAllProxies) {
        selectAllProxies.addEventListener('change', (e) => {
            console.log('Select all proxies checkbox changed');
            toggleSelectAllProxies(e.target.checked);
        });
    } else {
        console.error('selectAllProxies not found');
    }
    
    // Quantum profile management
    const createQuantumProfileBtn = document.getElementById('createQuantumProfileBtn');
    if (createQuantumProfileBtn) {
        createQuantumProfileBtn.addEventListener('click', () => {
            console.log('Create quantum profile button clicked');
            showCreateQuantumProfileModal();
        });
    } else {
        console.error('createQuantumProfileBtn not found');
    }
    
    const closeQuantumProfileModal = document.getElementById('closeQuantumProfileModal');
    if (closeQuantumProfileModal) {
        closeQuantumProfileModal.addEventListener('click', () => {
            console.log('Close quantum profile modal clicked');
            hideCreateQuantumProfileModal();
        });
    } else {
        console.error('closeQuantumProfileModal not found');
    }
    
    const cancelQuantumProfile = document.getElementById('cancelQuantumProfile');
    if (cancelQuantumProfile) {
        cancelQuantumProfile.addEventListener('click', () => {
            console.log('Cancel quantum profile clicked');
            hideCreateQuantumProfileModal();
        });
    } else {
        console.error('cancelQuantumProfile not found');
    }
    
    const quantumProfileForm = document.getElementById('quantumProfileForm');
    if (quantumProfileForm) {
        quantumProfileForm.addEventListener('submit', (e) => {
            console.log('Quantum profile form submitted');
            createQuantumProfile(e);
        });
    } else {
        console.error('quantumProfileForm not found');
    }
    
    // Bot control
    const botForm = document.getElementById('botForm');
    if (botForm) {
        botForm.addEventListener('submit', (e) => {
            console.log('Bot form submitted');
            startBot(e);
        });
    } else {
        console.error('botForm not found');
    }
    
    const actionType = document.getElementById('actionType');
    if (actionType) {
        actionType.addEventListener('change', () => {
            console.log('Action type changed');
            updateActionParams();
        });
    } else {
        console.error('actionType not found');
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            console.log('Refresh button clicked');
            refreshData();
        });
    } else {
        console.error('refreshBtn not found');
    }
    
    // Clear logs
    const clearLogsBtn = document.getElementById('clearLogsBtn');
    if (clearLogsBtn) {
        clearLogsBtn.addEventListener('click', () => {
            console.log('Clear logs button clicked');
            clearLogs();
        });
    } else {
        console.error('clearLogsBtn not found');
    }
    
    // Event delegation for dynamically created buttons
    document.addEventListener('click', (e) => {
        const action = e.target.closest('[data-action]')?.dataset.action;
        if (!action) return;
        
        console.log('Event delegation caught action:', action);
        
        switch (action) {
            case 'edit-profile':
                const profileId = e.target.closest('[data-action]').dataset.profileId;
                editProfile(profileId);
                break;
            case 'delete-profile':
                const deleteProfileId = e.target.closest('[data-action]').dataset.profileId;
                deleteProfile(deleteProfileId);
                break;
            case 'stop-bot':
                const sessionId = e.target.closest('[data-action]').dataset.sessionId;
                stopBot(sessionId);
                break;
            case 'test-proxy':
                const testProxyId = e.target.closest('[data-action]').dataset.proxyId;
                testProxy(testProxyId);
                break;
            case 'delete-proxy':
                const deleteProxyId = e.target.closest('[data-action]').dataset.proxyId;
                deleteProxy(deleteProxyId);
                break;
            case 'activate-quantum-profile':
                const activateProfileId = e.target.closest('[data-action]').dataset.profileId;
                activateQuantumProfile(activateProfileId);
                break;
            case 'deactivate-quantum-profile':
                const deactivateProfileId = e.target.closest('[data-action]').dataset.profileId;
                deactivateQuantumProfile(deactivateProfileId);
                break;
            case 'edit-quantum-profile':
                const editQuantumProfileId = e.target.closest('[data-action]').dataset.profileId;
                editQuantumProfile(editQuantumProfileId);
                break;
            case 'delete-quantum-profile':
                const deleteQuantumProfileId = e.target.closest('[data-action]').dataset.profileId;
                deleteQuantumProfile(deleteQuantumProfileId);
                break;
            case 'close-notification':
                e.target.closest('[data-action]').parentElement.parentElement.remove();
                break;
        }
    });
    
    console.log('Event listeners setup complete');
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
        case 'quantum':
            loadQuantumProfiles();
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
    loadQuantumProfiles();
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
                <button data-action="edit-profile" data-profile-id="${profile.id}" class="text-indigo-600 hover:text-indigo-900 mr-3">
                    <i class="fas fa-edit"></i>
                </button>
                <button data-action="delete-profile" data-profile-id="${profile.id}" class="text-red-600 hover:text-red-900">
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
    console.log('showCreateProfileModal called');
    const modal = document.getElementById('createProfileModal');
    if (modal) {
        modal.style.display = 'block';
        console.log('Profile modal shown');
    } else {
        console.error('createProfileModal not found');
    }
}

// Приховування модального вікна створення профілю
function hideCreateProfileModal() {
    console.log('hideCreateProfileModal called');
    const modal = document.getElementById('createProfileModal');
    if (modal) {
        modal.style.display = 'none';
        console.log('Profile modal hidden');
    } else {
        console.error('createProfileModal not found');
    }
    
    const form = document.getElementById('profileForm');
    if (form) {
        form.reset();
    }
}

// Створення профілю
function createProfile(e) {
    console.log('createProfile function called');
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('profileName').value,
        type: document.getElementById('profileType').value,
        username: document.getElementById('profileUsername').value,
        password: document.getElementById('profilePassword').value
    };
    
    console.log('Profile form data:', formData);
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
                <button data-action="stop-bot" data-session-id="${session.id}" class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm">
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
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <input type="checkbox" class="proxy-checkbox mr-3" value="${proxy.id}" onchange="updateSelectedProxiesCount(); updateBulkActionButtons();">
                ${proxy.host}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${proxy.port}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    proxy.type === 'http' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                }">
                    ${proxy.type.toUpperCase()}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    proxy.status === 'working' ? 'bg-green-100 text-green-800' : 
                    proxy.status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                }">
                    ${proxy.status || 'Unknown'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button data-action="test-proxy" data-proxy-id="${proxy.id}" class="text-blue-600 hover:text-blue-900 mr-3" title="Test Proxy">
                    <i class="fas fa-vial"></i>
                </button>
                <button data-action="delete-proxy" data-proxy-id="${proxy.id}" class="text-red-600 hover:text-red-900" title="Delete Proxy">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    // Update counters and buttons
    updateSelectedProxiesCount();
    updateBulkActionButtons();
}

// Показ модального вікна додавання проксі
function showAddProxyModal() {
    console.log('showAddProxyModal called');
    const modal = document.getElementById('addProxyModal');
    if (modal) {
        modal.style.display = 'block';
        console.log('Proxy modal shown');
    } else {
        console.error('addProxyModal not found');
    }
}

// Приховування модального вікна додавання проксі
function hideAddProxyModal() {
    console.log('hideAddProxyModal called');
    const modal = document.getElementById('addProxyModal');
    if (modal) {
        modal.style.display = 'none';
        console.log('Proxy modal hidden');
    } else {
        console.error('addProxyModal not found');
    }
    
    const form = document.getElementById('proxyForm');
    if (form) {
        form.reset();
    }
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

// Тестування проксі
function testProxy(proxyId) {
    fetch(`/api/proxies/${proxyId}/test`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.working) {
            showNotification('Proxy is working!', 'success');
        } else {
            showNotification('Proxy test failed', 'error');
        }
        loadProxies(); // Refresh to show updated status
    })
    .catch(error => {
        showNotification('Failed to test proxy', 'error');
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

// Видалення всіх проксі
function deleteAllProxies() {
    fetch('/api/proxies')
        .then(response => response.json())
        .then(proxies => {
            const proxyCount = proxies.length;
            if (proxyCount === 0) {
                showNotification('No proxies to delete', 'info');
                return;
            }
            
            if (confirm(`Are you sure you want to delete ALL ${proxyCount} proxies? This action cannot be undone!`)) {
                fetch('/api/proxies', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                })
                .then(response => response.json())
                .then(data => {
                    showNotification(data.message || `Successfully deleted ${data.deleted} proxies`, 'success');
                    loadProxies();
                })
                .catch(error => {
                    showNotification('Failed to delete all proxies', 'error');
                    console.error('Error deleting all proxies:', error);
                });
            }
        })
        .catch(error => {
            showNotification('Failed to load proxies', 'error');
            console.error('Error loading proxies:', error);
        });
}

// === ADVANCED PROXY MANAGEMENT ===

// Показ модального вікна для масового додавання проксі
function showBulkAddProxiesModal() {
    console.log('showBulkAddProxiesModal called');
    const modal = document.getElementById('bulkAddProxiesModal');
    if (modal) {
        modal.style.display = 'block';
        console.log('Bulk add proxies modal shown');
    } else {
        console.error('bulkAddProxiesModal not found');
        // Create modal dynamically if it doesn't exist
        createBulkAddProxiesModal();
    }
}

// Створення модального вікна для масового додавання проксі
function createBulkAddProxiesModal() {
    const modal = document.createElement('div');
    modal.id = 'bulkAddProxiesModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="flex justify-between items-center p-6 border-b">
                <h3 class="text-lg font-semibold text-gray-900">Bulk Add Proxies</h3>
                <button id="closeBulkAddProxiesModal" class="text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="p-6 space-y-4">
                <div>
                    <label class="form-label">Proxy List (one per line)</label>
                    <textarea id="bulkProxyList" class="form-input" rows="10" placeholder="Format: host:port:username:password&#10;Example:&#10;127.0.0.1:8080:user:pass&#10;192.168.1.1:3128"></textarea>
                </div>
                
                <div class="flex justify-end space-x-3">
                    <button id="cancelBulkAddProxies" class="btn-secondary">Cancel</button>
                    <button id="submitBulkAddProxies" class="btn-primary">Add Proxies</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listeners
    document.getElementById('closeBulkAddProxiesModal').addEventListener('click', hideBulkAddProxiesModal);
    document.getElementById('cancelBulkAddProxies').addEventListener('click', hideBulkAddProxiesModal);
    document.getElementById('submitBulkAddProxies').addEventListener('click', submitBulkAddProxies);
    
    modal.style.display = 'block';
}

// Приховування модального вікна масового додавання проксі
function hideBulkAddProxiesModal() {
    console.log('hideBulkAddProxiesModal called');
    const modal = document.getElementById('bulkAddProxiesModal');
    if (modal) {
        modal.style.display = 'none';
        console.log('Bulk add proxies modal hidden');
    }
}

// Масове додавання проксі
function submitBulkAddProxies() {
    const proxyList = document.getElementById('bulkProxyList').value;
    if (!proxyList.trim()) {
        showNotification('Please enter proxy list', 'error');
        return;
    }
    
    const proxies = [];
    const lines = proxyList.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
        const parts = line.split(':');
        if (parts.length >= 2) {
            const proxy = {
                host: parts[0].trim(),
                port: parseInt(parts[1].trim()),
                type: 'http',
                username: parts[2] ? parts[2].trim() : null,
                password: parts[3] ? parts[3].trim() : null
            };
            proxies.push(proxy);
        }
    }
    
    if (proxies.length === 0) {
        showNotification('No valid proxies found', 'error');
        return;
    }
    
    fetch('/api/proxies/bulk', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ proxies })
    })
    .then(response => response.json())
    .then(data => {
        showNotification(`Successfully added ${data.added} proxies`, 'success');
        hideBulkAddProxiesModal();
        loadProxies();
    })
    .catch(error => {
        showNotification('Failed to add proxies', 'error');
        console.error('Error adding bulk proxies:', error);
    });
}

// Імпорт проксі
function importProxies() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.txt,.csv';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const content = event.target.result;
                const proxies = parseProxyFile(content);
                if (proxies.length > 0) {
                    fetch('/api/proxies/bulk', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ proxies })
                    })
                    .then(response => response.json())
                    .then(data => {
                        showNotification(`Successfully imported ${data.added} proxies`, 'success');
                        loadProxies();
                    })
                    .catch(error => {
                        showNotification('Failed to import proxies', 'error');
                    });
                } else {
                    showNotification('No valid proxies found in file', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Парсинг файлу проксі
function parseProxyFile(content) {
    const proxies = [];
    const lines = content.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
        const parts = line.split(/[:,\s]+/);
        if (parts.length >= 2) {
            const proxy = {
                host: parts[0].trim(),
                port: parseInt(parts[1].trim()),
                type: 'http',
                username: parts[2] ? parts[2].trim() : null,
                password: parts[3] ? parts[3].trim() : null
            };
            proxies.push(proxy);
        }
    }
    
    return proxies;
}

// Експорт проксі
function exportProxies() {
    fetch('/api/proxies')
        .then(response => response.json())
        .then(proxies => {
            if (proxies.length === 0) {
                showNotification('No proxies to export', 'info');
                return;
            }
            
            const content = proxies.map(proxy => 
                `${proxy.host}:${proxy.port}${proxy.username ? ':' + proxy.username : ''}${proxy.password ? ':' + proxy.password : ''}`
            ).join('\n');
            
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `proxies_${new Date().toISOString().split('T')[0]}.txt`;
            a.click();
            URL.revokeObjectURL(url);
            
            showNotification(`Exported ${proxies.length} proxies`, 'success');
        })
        .catch(error => {
            showNotification('Failed to export proxies', 'error');
        });
}

// Тестування всіх проксі
function testAllProxies() {
    fetch('/api/proxies/test-all', {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        showNotification(`Tested ${data.tested} proxies. ${data.working} working, ${data.failed} failed`, 'info');
        loadProxies(); // Refresh to show updated status
    })
    .catch(error => {
        showNotification('Failed to test proxies', 'error');
    });
}

// Очищення проксі
function cleanupProxies() {
    if (confirm('This will remove all non-working proxies. Continue?')) {
        fetch('/api/proxies/cleanup', {
            method: 'POST'
        })
        .then(response => response.json())
        .then(data => {
            showNotification(`Removed ${data.removed} non-working proxies`, 'success');
            loadProxies();
        })
        .catch(error => {
            showNotification('Failed to cleanup proxies', 'error');
        });
    }
}

// Масове видалення проксі
function bulkDeleteProxies() {
    const selectedProxies = getSelectedProxies();
    if (selectedProxies.length === 0) {
        showNotification('No proxies selected', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to delete ${selectedProxies.length} selected proxies?`)) {
        fetch('/api/proxies/bulk-delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ proxyIds: selectedProxies })
        })
        .then(response => response.json())
        .then(data => {
            showNotification(`Successfully deleted ${data.deleted} proxies`, 'success');
            loadProxies();
        })
        .catch(error => {
            showNotification('Failed to delete selected proxies', 'error');
        });
    }
}

// Масове тестування проксі
function bulkTestProxies() {
    const selectedProxies = getSelectedProxies();
    if (selectedProxies.length === 0) {
        showNotification('No proxies selected', 'error');
        return;
    }
    
    fetch('/api/proxies/bulk-test', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ proxyIds: selectedProxies })
    })
    .then(response => response.json())
    .then(data => {
        showNotification(`Tested ${data.tested} proxies. ${data.working} working, ${data.failed} failed`, 'info');
        loadProxies();
    })
    .catch(error => {
        showNotification('Failed to test selected proxies', 'error');
    });
}

// Перемикання вибору всіх проксі
function toggleSelectAllProxies(checked) {
    const checkboxes = document.querySelectorAll('.proxy-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = checked;
    });
    updateSelectedProxiesCount();
    updateBulkActionButtons();
}

// Отримання вибраних проксі
function getSelectedProxies() {
    const checkboxes = document.querySelectorAll('.proxy-checkbox:checked');
    return Array.from(checkboxes).map(checkbox => checkbox.value);
}

// Оновлення лічильника вибраних проксі
function updateSelectedProxiesCount() {
    const selectedCount = getSelectedProxies().length;
    const countElement = document.getElementById('selectedProxiesCount');
    if (countElement) {
        countElement.textContent = selectedCount;
    }
}

// Оновлення кнопок масових дій
function updateBulkActionButtons() {
    const selectedCount = getSelectedProxies().length;
    const bulkDeleteBtn = document.getElementById('bulkDeleteProxiesBtn');
    const bulkTestBtn = document.getElementById('bulkTestProxiesBtn');
    
    if (bulkDeleteBtn) {
        bulkDeleteBtn.disabled = selectedCount === 0;
    }
    if (bulkTestBtn) {
        bulkTestBtn.disabled = selectedCount === 0;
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
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error('Response is not JSON');
            }
            return response.json();
        })
        .then(data => {
            updateStats(data);
        })
        .catch(error => {
            console.error('Failed to load stats:', error);
            // Set default values when stats fail to load
            document.getElementById('activeProfiles').textContent = '0';
            document.getElementById('activeBots').textContent = '0';
            document.getElementById('totalLikes').textContent = '0';
            document.getElementById('totalFollows').textContent = '0';
            document.getElementById('quantumProfiles').textContent = '0';
        });
}

// Оновлення статистики
function updateStats(data) {
    // Check if data exists and is valid
    if (!data || typeof data !== 'object') {
        console.error('Invalid stats data received:', data);
        return;
    }
    
    console.log('Updating stats with data:', data);
    
    if (data.browser) {
        document.getElementById('activeProfiles').textContent = data.browser.active || 0;
    }
    
    if (data.twitter) {
        document.getElementById('activeBots').textContent = data.twitter.activeSessions || 0;
        document.getElementById('totalLikes').textContent = data.twitter.totalStats?.likes || 0;
        document.getElementById('totalFollows').textContent = data.twitter.totalStats?.follows || 0;
    }
    
    if (data.quantum) {
        document.getElementById('quantumProfiles').textContent = data.quantum.active || 0;
    }
}

// === QUANTUM PROFILES MANAGEMENT ===

// Завантаження квантових профілів
function loadQuantumProfiles() {
    fetch('/api/quantum/all')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error('Response is not JSON');
            }
            return response.json();
        })
        .then(data => {
            quantumProfiles = data.profiles || data.quantumProfiles || [];
            renderQuantumProfiles();
            updateQuantumProfileSelect();
        })
        .catch(error => {
            console.error('Failed to load quantum profiles:', error);
            quantumProfiles = [];
            renderQuantumProfiles();
            showNotification('Failed to load quantum profiles', 'error');
        });
}

// Відображення квантових профілів
function renderQuantumProfiles() {
    const tbody = document.getElementById('quantumProfilesTable');
    tbody.innerHTML = '';
    
    if (quantumProfiles.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="px-6 py-4 text-center text-gray-500">
                    No quantum profiles found. Create your first quantum profile to get started.
                </td>
            </tr>
        `;
        return;
    }
    
    quantumProfiles.forEach(profile => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                        <div class="h-10 w-10 rounded-full bg-purple-300 flex items-center justify-center">
                            <i class="fas fa-atom text-purple-600"></i>
                        </div>
                    </div>
                    <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">${profile.profile ? profile.profile.name : profile.name}</div>
                        <div class="text-sm text-gray-500">${profile.profile ? profile.profile.username : 'N/A'}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    (profile.profile ? profile.profile.type : profile.type) === 'desktop' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                }">
                    ${profile.profile ? profile.profile.type : profile.type}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    profile.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }">
                    ${profile.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${new Date(profile.createdAt).toLocaleDateString()}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                ${profile.isActive ? 
                    `<button data-action="deactivate-quantum-profile" data-profile-id="${profile.id}" class="text-yellow-600 hover:text-yellow-900 mr-3" title="Deactivate">
                        <i class="fas fa-pause"></i>
                    </button>` :
                    `<button data-action="activate-quantum-profile" data-profile-id="${profile.id}" class="text-green-600 hover:text-green-900 mr-3" title="Activate">
                        <i class="fas fa-play"></i>
                    </button>`
                }
                <button data-action="edit-quantum-profile" data-profile-id="${profile.id}" class="text-indigo-600 hover:text-indigo-900 mr-3" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button data-action="delete-quantum-profile" data-profile-id="${profile.id}" class="text-red-600 hover:text-red-900" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Оновлення селекту квантових профілів
function updateQuantumProfileSelect() {
    const select = document.getElementById('quantumProfileProxy');
    select.innerHTML = '<option value="">No Proxy</option>';
    
    // Load proxies for the select
    fetch('/api/proxies')
        .then(response => response.json())
        .then(proxies => {
            proxies.forEach(proxy => {
                const option = document.createElement('option');
                option.value = proxy.id;
                option.textContent = `${proxy.host}:${proxy.port} (${proxy.type})`;
                select.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Failed to load proxies for select:', error);
        });
}

// Показ модального вікна створення квантового профілю
function showCreateQuantumProfileModal() {
    console.log('showCreateQuantumProfileModal called');
    updateQuantumProfileSelect();
    const modal = document.getElementById('createQuantumProfileModal');
    if (modal) {
        modal.style.display = 'block';
        console.log('Quantum profile modal shown');
    } else {
        console.error('createQuantumProfileModal not found');
    }
}

// Приховування модального вікна створення квантового профілю
function hideCreateQuantumProfileModal() {
    console.log('hideCreateQuantumProfileModal called');
    const modal = document.getElementById('createQuantumProfileModal');
    if (modal) {
        modal.style.display = 'none';
        console.log('Quantum profile modal hidden');
    } else {
        console.error('createQuantumProfileModal not found');
    }
    
    const form = document.getElementById('quantumProfileForm');
    if (form) {
        form.reset();
    }
}

// Створення квантового профілю
function createQuantumProfile(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('quantumProfileName').value,
        type: document.getElementById('quantumProfileType').value,
        username: document.getElementById('quantumProfileUsername').value,
        password: document.getElementById('quantumProfilePassword').value,
        proxyId: document.getElementById('quantumProfileProxy').value || null,
        platform: document.getElementById('quantumProfilePlatform').value,
        language: document.getElementById('quantumProfileLanguage').value,
        timezone: document.getElementById('quantumProfileTimezone').value
    };
    
    console.log('Creating quantum profile with data:', formData);
    
    fetch('/api/quantum/create', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => {
        console.log('Response status:', response.status);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log('Response data:', data);
        if (data.success) {
            showNotification('Quantum profile created successfully!', 'success');
            hideCreateQuantumProfileModal();
            loadQuantumProfiles();
        } else {
            showNotification(data.message || data.error || 'Failed to create quantum profile', 'error');
        }
    })
    .catch(error => {
        console.error('Error creating quantum profile:', error);
        showNotification('Failed to create quantum profile: ' + error.message, 'error');
    });
}

// Активація квантового профілю
function activateQuantumProfile(quantumId) {
    fetch(`/api/quantum/${quantumId}/activate`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Quantum profile activated successfully!', 'success');
            loadQuantumProfiles();
        } else {
            showNotification(data.message || 'Failed to activate quantum profile', 'error');
        }
    })
    .catch(error => {
        console.error('Error activating quantum profile:', error);
        showNotification('Failed to activate quantum profile', 'error');
    });
}

// Деактивація квантового профілю
function deactivateQuantumProfile(quantumId) {
    fetch(`/api/quantum/${quantumId}/deactivate`, {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Quantum profile deactivated successfully!', 'success');
            loadQuantumProfiles();
        } else {
            showNotification(data.message || 'Failed to deactivate quantum profile', 'error');
        }
    })
    .catch(error => {
        console.error('Error deactivating quantum profile:', error);
        showNotification('Failed to deactivate quantum profile', 'error');
    });
}

// Редагування квантового профілю
function editQuantumProfile(quantumId) {
    const profile = quantumProfiles.find(p => p.id === quantumId);
    if (profile) {
        // Заповнення форми даними профілю
        document.getElementById('quantumProfileName').value = profile.profile ? profile.profile.name : profile.name;
        document.getElementById('quantumProfileType').value = profile.profile ? profile.profile.type : profile.type;
        document.getElementById('quantumProfileUsername').value = profile.profile ? profile.profile.username : '';
        
        showCreateQuantumProfileModal();
    }
}

// Видалення квантового профілю
function deleteQuantumProfile(quantumId) {
    if (confirm('Are you sure you want to delete this quantum profile? This action cannot be undone.')) {
        fetch(`/api/quantum/${quantumId}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('Quantum profile deleted successfully!', 'success');
                loadQuantumProfiles();
            } else {
                showNotification(data.message || 'Failed to delete quantum profile', 'error');
            }
        })
        .catch(error => {
            console.error('Error deleting quantum profile:', error);
            showNotification('Failed to delete quantum profile', 'error');
        });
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
            <button data-action="close-notification" class="ml-auto text-white hover:text-gray-200">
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
    console.log('refreshData function called');
    loadProfiles();
    loadQuantumProfiles();
    loadBotStatus();
    loadStats();
    showNotification('Data refreshed', 'info');
}

// Event delegation handles all button clicks now 