// Приклади використання API для Antidetect Browser

const API_BASE = 'http://localhost:3000/api';

// Функція для виконання HTTP запитів
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    };
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'API request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// === ПРИКЛАДИ РОБОТИ З ПРОФІЛЯМИ ===

// Створення нового профілю
async function createProfile() {
    const profileData = {
        name: 'Test Profile',
        type: 'desktop',
        username: 'testuser@example.com',
        password: 'testpassword123'
    };
    
    try {
        const profile = await apiRequest('/profiles', {
            method: 'POST',
            body: JSON.stringify(profileData)
        });
        console.log('Profile created:', profile);
        return profile;
    } catch (error) {
        console.error('Failed to create profile:', error);
    }
}

// Отримання всіх профілів
async function getProfiles() {
    try {
        const profiles = await apiRequest('/profiles');
        console.log('Profiles:', profiles);
        return profiles;
    } catch (error) {
        console.error('Failed to get profiles:', error);
    }
}

// Отримання конкретного профілю
async function getProfile(profileId) {
    try {
        const profile = await apiRequest(`/profiles/${profileId}`);
        console.log('Profile:', profile);
        return profile;
    } catch (error) {
        console.error('Failed to get profile:', error);
    }
}

// Оновлення профілю
async function updateProfile(profileId) {
    const updateData = {
        name: 'Updated Profile Name',
        type: 'mobile'
    };
    
    try {
        const profile = await apiRequest(`/profiles/${profileId}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
        console.log('Profile updated:', profile);
        return profile;
    } catch (error) {
        console.error('Failed to update profile:', error);
    }
}

// Видалення профілю
async function deleteProfile(profileId) {
    try {
        const result = await apiRequest(`/profiles/${profileId}`, {
            method: 'DELETE'
        });
        console.log('Profile deleted:', result);
        return result;
    } catch (error) {
        console.error('Failed to delete profile:', error);
    }
}

// === ПРИКЛАДИ РОБОТИ З TWITTER БОТАМИ ===

// Запуск бота для лайку твіту
async function likeTweet(profileId, tweetUrl) {
    const botConfig = {
        profileId,
        tweetUrl
    };
    
    try {
        const result = await apiRequest('/twitter/like', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Like bot started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start like bot:', error);
    }
}

// Запуск бота для підписки на користувача
async function followUser(profileId, username) {
    const botConfig = {
        profileId,
        username
    };
    
    try {
        const result = await apiRequest('/twitter/follow', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Follow bot started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start follow bot:', error);
    }
}

// Запуск бота для ретвіту
async function retweet(profileId, tweetUrl) {
    const botConfig = {
        profileId,
        tweetUrl
    };
    
    try {
        const result = await apiRequest('/twitter/retweet', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Retweet bot started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start retweet bot:', error);
    }
}

// Запуск бота для постингу твіту
async function postTweet(profileId, content) {
    const botConfig = {
        profileId,
        content
    };
    
    try {
        const result = await apiRequest('/twitter/tweet', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Tweet bot started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start tweet bot:', error);
    }
}

// Запуск складного бота з множинними діями
async function startComplexBot(profileId) {
    const botConfig = {
        profileId,
        actions: [
            { type: 'scroll', duration: 30000 },
            { type: 'like', tweetUrl: 'https://twitter.com/user/status/123456789' },
            { type: 'follow', username: 'example_user' },
            { type: 'tweet', content: 'Hello from my bot! #automation' }
        ],
        settings: {
            delayBetweenActions: 10000,
            maxActionsPerSession: 20,
            randomizeDelays: true
        }
    };
    
    try {
        const result = await apiRequest('/twitter/start', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Complex bot started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start complex bot:', error);
    }
}

// Масові операції
async function bulkLike(profileId, tweetUrls) {
    const botConfig = {
        profileId,
        tweetUrls
    };
    
    try {
        const result = await apiRequest('/twitter/bulk-like', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Bulk like started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start bulk like:', error);
    }
}

async function bulkFollow(profileId, usernames) {
    const botConfig = {
        profileId,
        usernames
    };
    
    try {
        const result = await apiRequest('/twitter/bulk-follow', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Bulk follow started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start bulk follow:', error);
    }
}

// Автоматичний лайк за хештегом
async function autoLikeByHashtag(profileId, hashtag, count = 10) {
    const botConfig = {
        profileId,
        hashtag,
        count
    };
    
    try {
        const result = await apiRequest('/twitter/auto-like-hashtag', {
            method: 'POST',
            body: JSON.stringify(botConfig)
        });
        console.log('Auto like by hashtag started:', result);
        return result;
    } catch (error) {
        console.error('Failed to start auto like by hashtag:', error);
    }
}

// Отримання статусу ботів
async function getBotStatus() {
    try {
        const status = await apiRequest('/twitter/sessions');
        console.log('Bot status:', status);
        return status;
    } catch (error) {
        console.error('Failed to get bot status:', error);
    }
}

// Зупинка бота
async function stopBot(sessionId) {
    try {
        const result = await apiRequest(`/twitter/stop/${sessionId}`, {
            method: 'POST'
        });
        console.log('Bot stopped:', result);
        return result;
    } catch (error) {
        console.error('Failed to stop bot:', error);
    }
}

// === ПРИКЛАДИ РОБОТИ З ПРОКСІ ===

// Додавання проксі
async function addProxy() {
    const proxyData = {
        host: 'proxy.example.com',
        port: 8080,
        type: 'http',
        username: 'proxyuser',
        password: 'proxypass'
    };
    
    try {
        const proxy = await apiRequest('/proxies', {
            method: 'POST',
            body: JSON.stringify(proxyData)
        });
        console.log('Proxy added:', proxy);
        return proxy;
    } catch (error) {
        console.error('Failed to add proxy:', error);
    }
}

// Отримання всіх проксі
async function getProxies() {
    try {
        const proxies = await apiRequest('/proxies');
        console.log('Proxies:', proxies);
        return proxies;
    } catch (error) {
        console.error('Failed to get proxies:', error);
    }
}

// === ОТРИМАННЯ СТАТИСТИКИ ===

// Отримання загальної статистики
async function getStats() {
    try {
        const stats = await apiRequest('/stats');
        console.log('System stats:', stats);
        return stats;
    } catch (error) {
        console.error('Failed to get stats:', error);
    }
}

// === ПРИКЛАД ВИКОРИСТАННЯ ===

async function runExample() {
    console.log('=== Antidetect Browser API Examples ===\n');
    
    // Створення профілю
    console.log('1. Creating profile...');
    const profile = await createProfile();
    
    if (profile) {
        // Запуск різних типів ботів
        console.log('\n2. Starting different bot types...');
        
        // Лайк твіту
        await likeTweet(profile.id, 'https://twitter.com/example/status/123456789');
        
        // Підписка на користувача
        await followUser(profile.id, 'example_user');
        
        // Постинг твіту
        await postTweet(profile.id, 'Hello from API! #antidetect #automation');
        
        // Масові операції
        const tweetUrls = [
            'https://twitter.com/user1/status/111111111',
            'https://twitter.com/user2/status/222222222',
            'https://twitter.com/user3/status/333333333'
        ];
        await bulkLike(profile.id, tweetUrls);
        
        const usernames = ['user1', 'user2', 'user3', 'user4', 'user5'];
        await bulkFollow(profile.id, usernames);
        
        // Автоматичний лайк за хештегом
        await autoLikeByHashtag(profile.id, 'technology', 5);
        
        // Отримання статусу
        console.log('\n3. Getting bot status...');
        await getBotStatus();
        
        // Отримання статистики
        console.log('\n4. Getting system stats...');
        await getStats();
    }
    
    // Робота з проксі
    console.log('\n5. Working with proxies...');
    await addProxy();
    await getProxies();
}

// Експорт функцій для використання в інших модулях
module.exports = {
    createProfile,
    getProfiles,
    getProfile,
    updateProfile,
    deleteProfile,
    likeTweet,
    followUser,
    retweet,
    postTweet,
    startComplexBot,
    bulkLike,
    bulkFollow,
    autoLikeByHashtag,
    getBotStatus,
    stopBot,
    addProxy,
    getProxies,
    getStats,
    runExample
};

// Запуск прикладу, якщо файл виконується напряму
if (require.main === module) {
    runExample().catch(console.error);
} 