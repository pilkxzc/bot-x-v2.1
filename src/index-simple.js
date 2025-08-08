const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

class SimpleProfileManager {
    constructor() {
        this.dbPath = path.join(__dirname, '../../data/profiles.json');
        this.profiles = [];
        this.init();
    }

    async init() {
        try {
            await fs.ensureDir(path.dirname(this.dbPath));
            if (await fs.pathExists(this.dbPath)) {
                this.profiles = await fs.readJson(this.dbPath);
            }
            console.log('✅ ProfileManager initialized');
        } catch (error) {
            console.error('❌ ProfileManager init error:', error);
        }
    }

    async saveProfiles() {
        await fs.writeJson(this.dbPath, this.profiles, { spaces: 2 });
    }

    async createProfile(profileData) {
        const profile = {
            id: uuidv4(),
            name: profileData.name,
            type: profileData.type || 'desktop',
            userAgent: profileData.userAgent,
            createdAt: new Date().toISOString(),
            isActive: true
        };
        this.profiles.push(profile);
        await this.saveProfiles();
        return profile;
    }

    async getAllProfiles() {
        return this.profiles;
    }

    async deleteProfile(profileId) {
        this.profiles = this.profiles.filter(p => p.id !== profileId);
        await this.saveProfiles();
        return { id: profileId };
    }
}

class SimpleBrowserManager {
    constructor() {
        this.browsers = new Map();
        console.log('✅ BrowserManager initialized');
    }

    async createBrowser(profile) {
        const browserId = uuidv4();
        this.browsers.set(browserId, {
            id: browserId,
            profile,
            status: 'created',
            createdAt: new Date().toISOString()
        });
        return browserId;
    }

    async closeBrowser(browserId) {
        this.browsers.delete(browserId);
        return { id: browserId };
    }

    getAllBrowsers() {
        return Array.from(this.browsers.values());
    }
}

// Initialize managers
const profileManager = new SimpleProfileManager();
const browserManager = new SimpleBrowserManager();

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
        profiles: profileManager.profiles.length,
        browsers: browserManager.browsers.size
    });
});

// Profile routes
app.get('/api/profiles', async (req, res) => {
    try {
        const profiles = await profileManager.getAllProfiles();
        res.json(profiles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/profiles', async (req, res) => {
    try {
        const profile = await profileManager.createProfile(req.body);
        res.json(profile);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/profiles/:id', async (req, res) => {
    try {
        const result = await profileManager.deleteProfile(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Browser routes
app.get('/api/browsers', (req, res) => {
    try {
        const browsers = browserManager.getAllBrowsers();
        res.json(browsers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/browsers', async (req, res) => {
    try {
        const profile = await profileManager.getAllProfiles();
        const randomProfile = profile[Math.floor(Math.random() * profile.length)];
        if (!randomProfile) {
            return res.status(400).json({ error: 'No profiles available' });
        }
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

// Serve the main UI
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../ui/index.html'));
});

// Start server
app.listen(port, () => {
    console.log(`🚀 Antidetect Browser Server running on http://localhost:${port}`);
    console.log(`📊 Dashboard available at http://localhost:${port}`);
    console.log(`🔧 API available at http://localhost:${port}/api`);
    console.log(`📁 Profiles: ${profileManager.profiles.length}`);
    console.log(`🌐 Browsers: ${browserManager.browsers.size}`);
}); 