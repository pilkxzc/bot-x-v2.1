const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Simple in-memory storage
const profiles = [];
const browsers = new Map();

// Helper function to generate simple IDs
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// Helper function to save profiles to file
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

// Helper function to load profiles from file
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

// Load existing profiles
loadProfiles();

// Create Express app
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../ui')));

// API Routes
app.get('/api/status', (req, res) => {
    res.json({
        message: 'Antidetect Browser API is running!',
        status: 'success',
        timestamp: new Date().toISOString(),
        profiles: profiles.length,
        browsers: browsers.size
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
    res.json(Array.from(browsers.values()));
});

app.post('/api/browsers', (req, res) => {
    try {
        if (profiles.length === 0) {
            return res.status(400).json({ error: 'No profiles available' });
        }
        const randomProfile = profiles[Math.floor(Math.random() * profiles.length)];
        const browserId = generateId();
        browsers.set(browserId, {
            id: browserId,
            profile: randomProfile,
            status: 'created',
            createdAt: new Date().toISOString()
        });
        res.json({ id: browserId, profile: randomProfile });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/browsers/:id', (req, res) => {
    try {
        if (browsers.has(req.params.id)) {
            browsers.delete(req.params.id);
            res.json({ id: req.params.id });
        } else {
            res.status(404).json({ error: 'Browser not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Simple dashboard route
app.get('/dashboard', (req, res) => {
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>Antidetect Browser Dashboard</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .card { border: 1px solid #ddd; padding: 20px; margin: 10px 0; border-radius: 5px; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .btn { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 3px; cursor: pointer; margin: 5px; }
        .btn:hover { background: #0056b3; }
        .btn-danger { background: #dc3545; }
        .btn-danger:hover { background: #c82333; }
        .stats { display: flex; gap: 20px; margin-bottom: 20px; }
        .stat { text-align: center; background: white; padding: 20px; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stat h3 { margin: 0 0 10px 0; color: #333; }
        .stat p { font-size: 24px; font-weight: bold; color: #007bff; margin: 0; }
        input, select { padding: 8px; margin: 5px; border: 1px solid #ddd; border-radius: 3px; }
        .profile-item, .browser-item { border: 1px solid #eee; padding: 15px; margin: 10px 0; border-radius: 5px; background: #fafafa; }
        .profile-item strong, .browser-item strong { color: #333; }
        .profile-item small, .browser-item small { color: #666; }
    </style>
</head>
<body>
    <h1>🚀 Antidetect Browser Dashboard</h1>
    
    <div class="stats">
        <div class="stat">
            <h3>Profiles</h3>
            <p id="profileCount">${profiles.length}</p>
        </div>
        <div class="stat">
            <h3>Browsers</h3>
            <p id="browserCount">${browsers.size}</p>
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
        <h3>Browsers</h3>
        <button class="btn" onclick="createBrowser()">Create Browser</button>
        <div id="browsersList"></div>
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
                    if (browsers.length === 0) {
                        list.innerHTML = '<p style="color: #666; font-style: italic;">No browsers running.</p>';
                    } else {
                        list.innerHTML = browsers.map(b => 
                            '<div class="browser-item">' +
                            '<strong>Browser ' + b.id.substr(0, 8) + '</strong><br>' +
                            'Profile: ' + b.profile.name + '<br>' +
                            '<small>Created: ' + new Date(b.createdAt).toLocaleString() + '</small>' +
                            '<button onclick="deleteBrowser(\\'' + b.id + '\\')" class="btn btn-danger" style="float: right;">Close</button>' +
                            '</div>'
                        ).join('');
                    }
                    document.getElementById('browserCount').textContent = browsers.length;
                })
                .catch(error => {
                    console.error('Error loading browsers:', error);
                });
        }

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
    console.log(`🚀 Antidetect Browser Server running on http://localhost:${port}`);
    console.log(`📊 Dashboard available at http://localhost:${port}/dashboard`);
    console.log(`🔧 API available at http://localhost:${port}/api`);
    console.log(`📁 Profiles: ${profiles.length}`);
    console.log(`🌐 Browsers: ${browsers.size}`);
}); 