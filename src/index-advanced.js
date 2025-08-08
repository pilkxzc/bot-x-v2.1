const express = require('express');
const path = require('path');
const fs = require('fs');
const BrowserManager = require('./browser-manager');
require('dotenv').config();

// Простий менеджер профілів
const profiles = [];
const browsers = new Map();

// Допоміжні функції
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function saveProfiles() {
    try {
        const dataDir = path.join(__dirname, '../../data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        fs.writeFileSync(
            path.join(dataDir, 'profiles.json'), 
            JSON.stringify(profiles, null, 2)
        );
    } catch (error) {
        console.error('Error saving profiles:', error);
    }
}

function loadProfiles() {
    try {
        const profileFile = path.join(__dirname, '../../data/profiles.json');
        if (fs.existsSync(profileFile)) {
            const data = fs.readFileSync(profileFile, 'utf8');
            profiles.push(...JSON.parse(data));
        }
    } catch (error) {
        console.error('Error loading profiles:', error);
    }
}

// Завантаження профілів
loadProfiles();

// Ініціалізація менеджера браузерів
const browserManager = new BrowserManager();

// Створення Express додатку
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../ui')));

// API Routes
app.get('/api/status', (req, res) => {
    res.json({
        message: 'Advanced Antidetect Browser API is running!',
        status: 'success',
        timestamp: new Date().toISOString(),
        profiles: profiles.length,
        browsers: browserManager.getAllBrowsers().length
    });
});

// Profile routes
app.get('/api/profiles', (req, res) => {
    res.json(profiles);
});

app.post('/api/profiles', (req, res) => {
    try {
        const profile = {
            id: generateId(),
            name: req.body.name,
            type: req.body.type || 'desktop',
            userAgent: req.body.userAgent,
            createdAt: new Date().toISOString(),
            isActive: true
        };
        profiles.push(profile);
        saveProfiles();
        res.json(profile);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/profiles/:id', (req, res) => {
    try {
        const index = profiles.findIndex(p => p.id === req.params.id);
        if (index > -1) {
            profiles.splice(index, 1);
            saveProfiles();
            res.json({ id: req.params.id });
        } else {
            res.status(404).json({ error: 'Profile not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Browser routes
app.get('/api/browsers', (req, res) => {
    res.json(browserManager.getAllBrowsers());
});

app.post('/api/browsers', async (req, res) => {
    try {
        if (profiles.length === 0) {
            return res.status(400).json({ error: 'No profiles available' });
        }
        const randomProfile = profiles[Math.floor(Math.random() * profiles.length)];
        const browserId = await browserManager.createBrowser(randomProfile);
        res.json({ id: browserId, profile: randomProfile });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/browsers/:id', async (req, res) => {
    try {
        const result = await browserManager.closeBrowser(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Twitter login route
app.post('/api/browsers/:id/login-twitter', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const result = await browserManager.loginToTwitter(req.params.id, { username, password });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Twitter actions route
app.post('/api/browsers/:id/twitter-action', async (req, res) => {
    try {
        const { action, params } = req.body;
        if (!action) {
            return res.status(400).json({ error: 'Action required' });
        }

        const result = await browserManager.performTwitterAction(req.params.id, action, params);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Розширена dashboard
app.get('/dashboard', (req, res) => {
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>Advanced Antidetect Browser Dashboard</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .card { border: 1px solid #ddd; padding: 20px; margin: 10px 0; border-radius: 5px; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .btn { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 3px; cursor: pointer; margin: 5px; }
        .btn:hover { background: #0056b3; }
        .btn-danger { background: #dc3545; }
        .btn-danger:hover { background: #c82333; }
        .btn-success { background: #28a745; }
        .btn-success:hover { background: #218838; }
        .btn-warning { background: #ffc107; color: #212529; }
        .btn-warning:hover { background: #e0a800; }
        .stats { display: flex; gap: 20px; margin-bottom: 20px; }
        .stat { text-align: center; background: white; padding: 20px; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stat h3 { margin: 0 0 10px 0; color: #333; }
        .stat p { font-size: 24px; font-weight: bold; color: #007bff; margin: 0; }
        input, select, textarea { padding: 8px; margin: 5px; border: 1px solid #ddd; border-radius: 3px; width: 200px; }
        textarea { width: 300px; height: 60px; }
        .profile-item, .browser-item { border: 1px solid #eee; padding: 15px; margin: 10px 0; border-radius: 5px; background: #fafafa; }
        .profile-item strong, .browser-item strong { color: #333; }
        .profile-item small, .browser-item small { color: #666; }
        .login-form { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; }
        .action-form { background: #e7f3ff; padding: 15px; border-radius: 5px; margin: 10px 0; }
        .hidden { display: none; }
    </style>
</head>
<body>
    <h1>🚀 Advanced Antidetect Browser Dashboard</h1>
    
    <div class="stats">
        <div class="stat">
            <h3>Profiles</h3>
            <p id="profileCount">${profiles.length}</p>
        </div>
        <div class="stat">
            <h3>Browsers</h3>
            <p id="browserCount">${browserManager.getAllBrowsers().length}</p>
        </div>
    </div>

    <div class="card">
        <h3>Create Profile</h3>
        <input type="text" id="profileName" placeholder="Profile Name">
        <select id="profileType">
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
        </select>
        <button class="btn" onclick="createProfile()">Create Profile</button>
    </div>

    <div class="card">
        <h3>Profiles</h3>
        <div id="profilesList"></div>
    </div>

    <div class="card">
        <h3>Browser Management</h3>
        <button class="btn" onclick="createBrowser()">Create Browser</button>
        <div id="browsersList"></div>
    </div>

    <div class="card">
        <h3>Twitter Login</h3>
        <form class="login-form" onsubmit="loginToTwitter(); return false;">
            <select id="loginBrowserId">
                <option value="">Select Browser</option>
            </select>
            <input type="text" id="twitterUsername" placeholder="Twitter Username/Email">
            <input type="password" id="twitterPassword" placeholder="Twitter Password">
            <button type="submit" class="btn btn-success">Login to Twitter</button>
        </form>
    </div>

    <div class="card">
        <h3>Twitter Actions</h3>
        <div class="action-form">
            <select id="actionBrowserId">
                <option value="">Select Browser</option>
            </select>
            <select id="twitterAction">
                <option value="like">Like Tweet</option>
                <option value="retweet">Retweet</option>
                <option value="follow">Follow User</option>
                <option value="tweet">Post Tweet</option>
            </select>
            <div id="actionParams">
                <input type="text" id="tweetUrl" placeholder="Tweet URL" class="hidden">
                <input type="text" id="username" placeholder="Username to follow" class="hidden">
                <textarea id="tweetContent" placeholder="Tweet content" class="hidden"></textarea>
            </div>
            <button class="btn btn-warning" onclick="performTwitterAction()">Perform Action</button>
        </div>
    </div>

    <script>
        function createProfile() {
            const name = document.getElementById('profileName').value;
            const type = document.getElementById('profileType').value;
            
            if (!name) {
                alert('Please enter a profile name');
                return;
            }
            
            fetch('/api/profiles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, type })
            })
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    alert('Error: ' + data.error);
                } else {
                    location.reload();
                }
            })
            .catch(error => {
                alert('Error creating profile: ' + error);
            });
        }

        function createBrowser() {
            fetch('/api/browsers', { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    alert('Error: ' + data.error);
                } else {
                    location.reload();
                }
            })
            .catch(error => {
                alert('Error creating browser: ' + error);
            });
        }

        function deleteProfile(id) {
            if (confirm('Are you sure you want to delete this profile?')) {
                fetch('/api/profiles/' + id, { method: 'DELETE' })
                .then(response => response.json())
                .then(data => {
                    if (data.error) {
                        alert('Error: ' + data.error);
                    } else {
                        location.reload();
                    }
                })
                .catch(error => {
                    alert('Error deleting profile: ' + error);
                });
            }
        }

        function deleteBrowser(id) {
            if (confirm('Are you sure you want to close this browser?')) {
                fetch('/api/browsers/' + id, { method: 'DELETE' })
                .then(response => response.json())
                .then(data => {
                    if (data.error) {
                        alert('Error: ' + data.error);
                    } else {
                        location.reload();
                    }
                })
                .catch(error => {
                    alert('Error closing browser: ' + error);
                });
            }
        }

        function loginToTwitter() {
            const browserId = document.getElementById('loginBrowserId').value;
            const username = document.getElementById('twitterUsername').value;
            const password = document.getElementById('twitterPassword').value;

            if (!browserId || !username || !password) {
                alert('Please fill in all fields');
                return;
            }

            fetch('/api/browsers/' + browserId + '/login-twitter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Successfully logged in to Twitter!');
                } else {
                    alert('Login failed: ' + data.message);
                }
            })
            .catch(error => {
                alert('Error logging in: ' + error);
            });
        }

        function performTwitterAction() {
            const browserId = document.getElementById('actionBrowserId').value;
            const action = document.getElementById('twitterAction').value;
            
            if (!browserId || !action) {
                alert('Please select browser and action');
                return;
            }

            let params = {};
            switch (action) {
                case 'like':
                case 'retweet':
                    params.tweetUrl = document.getElementById('tweetUrl').value;
                    break;
                case 'follow':
                    params.username = document.getElementById('username').value;
                    break;
                case 'tweet':
                    params.content = document.getElementById('tweetContent').value;
                    break;
            }

            fetch('/api/browsers/' + browserId + '/twitter-action', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, params })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Action completed successfully!');
                } else {
                    alert('Action failed: ' + data.message);
                }
            })
            .catch(error => {
                alert('Error performing action: ' + error);
            });
        }

        function updateActionParams() {
            const action = document.getElementById('twitterAction').value;
            const params = document.getElementById('actionParams');
            
            // Hide all inputs
            params.querySelectorAll('input, textarea').forEach(el => el.classList.add('hidden'));
            
            // Show relevant input
            switch (action) {
                case 'like':
                case 'retweet':
                    document.getElementById('tweetUrl').classList.remove('hidden');
                    break;
                case 'follow':
                    document.getElementById('username').classList.remove('hidden');
                    break;
                case 'tweet':
                    document.getElementById('tweetContent').classList.remove('hidden');
                    break;
            }
        }

        function loadProfiles() {
            fetch('/api/profiles')
                .then(res => res.json())
                .then(profiles => {
                    const list = document.getElementById('profilesList');
                    if (profiles.length === 0) {
                        list.innerHTML = '<p style="color: #666; font-style: italic;">No profiles created yet.</p>';
                    } else {
                        list.innerHTML = profiles.map(p => 
                            '<div class="profile-item">' +
                            '<strong>' + p.name + '</strong> (' + p.type + ')<br>' +
                            '<small>Created: ' + new Date(p.createdAt).toLocaleString() + '</small>' +
                            '<button onclick="deleteProfile(\\'' + p.id + '\\')" class="btn btn-danger" style="float: right;">Delete</button>' +
                            '</div>'
                        ).join('');
                    }
                    document.getElementById('profileCount').textContent = profiles.length;
                })
                .catch(error => {
                    console.error('Error loading profiles:', error);
                });
        }

        function loadBrowsers() {
            fetch('/api/browsers')
                .then(res => res.json())
                .then(browsers => {
                    const list = document.getElementById('browsersList');
                    const loginSelect = document.getElementById('loginBrowserId');
                    const actionSelect = document.getElementById('actionBrowserId');
                    
                    if (browsers.length === 0) {
                        list.innerHTML = '<p style="color: #666; font-style: italic;">No browsers running.</p>';
                        loginSelect.innerHTML = '<option value="">Select Browser</option>';
                        actionSelect.innerHTML = '<option value="">Select Browser</option>';
                    } else {
                        list.innerHTML = browsers.map(b => 
                            '<div class="browser-item">' +
                            '<strong>Browser ' + b.id.substr(0, 8) + '</strong><br>' +
                            'Profile: ' + b.profile.name + ' (' + b.status + ')<br>' +
                            '<small>Created: ' + new Date(b.createdAt).toLocaleString() + '</small>' +
                            '<button onclick="deleteBrowser(\\'' + b.id + '\\')" class="btn btn-danger" style="float: right;">Close</button>' +
                            '</div>'
                        ).join('');
                        
                        const options = browsers.map(b => 
                            '<option value="' + b.id + '">' + b.profile.name + ' (' + b.id.substr(0, 8) + ')</option>'
                        ).join('');
                        
                        loginSelect.innerHTML = '<option value="">Select Browser</option>' + options;
                        actionSelect.innerHTML = '<option value="">Select Browser</option>' + options;
                    }
                    document.getElementById('browserCount').textContent = browsers.length;
                })
                .catch(error => {
                    console.error('Error loading browsers:', error);
                });
        }

        // Event listeners
        document.getElementById('twitterAction').addEventListener('change', updateActionParams);

        // Load data when page loads
        loadProfiles();
        loadBrowsers();
    </script>
</body>
</html>`;
    res.send(html);
});

// Redirect root to dashboard
app.get('/', (req, res) => {
    res.redirect('/dashboard');
});

// Start server
app.listen(port, () => {
    console.log(`🚀 Advanced Antidetect Browser Server running on http://localhost:${port}`);
    console.log(`📊 Dashboard available at http://localhost:${port}/dashboard`);
    console.log(`🔧 API available at http://localhost:${port}/api`);
    console.log(`📁 Profiles: ${profiles.length}`);
    console.log(`🌐 Browsers: ${browserManager.getAllBrowsers().length}`);
    console.log(`🛡️ Anti-detection features enabled`);
    console.log(`🐦 Twitter integration ready`);
}); 