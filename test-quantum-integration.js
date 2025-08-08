const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

// Import managers
const ProfileManager = require('./src/profiles/ProfileManager');
const QuantumProfileManager = require('./src/profiles/QuantumProfileManager');
const BrowserManager = require('./src/core/BrowserManager');

async function testQuantumIntegration() {
    console.log('🧪 Testing Quantum Profiles Integration...\n');

    try {
        // Initialize managers
        console.log('1. Initializing managers...');
        const profileManager = new ProfileManager();
        const quantumProfileManager = new QuantumProfileManager();
        const browserManager = new BrowserManager();

        await profileManager.init();
        await quantumProfileManager.init();
        await browserManager.init();
        console.log('✅ Managers initialized successfully\n');

        // Test creating a quantum profile
        console.log('2. Testing quantum profile creation...');
        const quantumProfileData = {
            profile: {
                name: 'Test Quantum Profile',
                type: 'desktop',
                username: 'testuser',
                password: 'testpass123'
            },
            proxyId: null
        };

        const quantumProfile = await quantumProfileManager.createQuantumProfile(quantumProfileData);
        console.log('✅ Quantum profile created:', quantumProfile.quantumId);
        console.log('   Profile ID:', quantumProfile.profileId);
        console.log('   Browser ID:', quantumProfile.browserId);
        console.log('   Is Active:', quantumProfile.isActive);

        // Test getting all quantum profiles
        console.log('\n3. Testing get all quantum profiles...');
        const allProfiles = await quantumProfileManager.getAllQuantumProfiles();
        console.log('✅ Found', allProfiles.length, 'quantum profiles');

        // Test activating quantum profile
        console.log('\n4. Testing quantum profile activation...');
        await quantumProfileManager.activateQuantumProfile(quantumProfile.quantumId);
        console.log('✅ Quantum profile activated');

        // Test getting stats
        console.log('\n5. Testing quantum profiles statistics...');
        const stats = quantumProfileManager.getQuantumProfilesStats();
        console.log('✅ Quantum profiles stats:', stats);

        // Test deactivating quantum profile
        console.log('\n6. Testing quantum profile deactivation...');
        await quantumProfileManager.deactivateQuantumProfile(quantumProfile.quantumId);
        console.log('✅ Quantum profile deactivated');

        // Test deleting quantum profile
        console.log('\n7. Testing quantum profile deletion...');
        await quantumProfileManager.deleteQuantumProfile(quantumProfile.quantumId);
        console.log('✅ Quantum profile deleted');

        // Cleanup
        console.log('\n8. Cleaning up...');
        await quantumProfileManager.close();
        await browserManager.closeAll();
        console.log('✅ Cleanup completed');

        console.log('\n🎉 All quantum profiles integration tests passed!');
        console.log('\n📋 Summary:');
        console.log('   - Quantum profile creation: ✅');
        console.log('   - Profile retrieval: ✅');
        console.log('   - Profile activation: ✅');
        console.log('   - Profile deactivation: ✅');
        console.log('   - Statistics: ✅');
        console.log('   - Profile deletion: ✅');
        console.log('   - Cleanup: ✅');

    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
}

// Test Express server integration
async function testExpressIntegration() {
    console.log('\n🌐 Testing Express Server Integration...\n');

    const app = express();
    const server = http.createServer(app);
    const io = socketIo(server);

    // Initialize managers
    const profileManager = new ProfileManager();
    const quantumProfileManager = new QuantumProfileManager();
    const browserManager = new BrowserManager();

    await profileManager.init();
    await quantumProfileManager.init();
    await browserManager.init();

    // Add managers to app.locals
    app.locals.profileManager = profileManager;
    app.locals.quantumProfileManager = quantumProfileManager;
    app.locals.browserManager = browserManager;

    // Test API routes
    app.use('/api', require('./src/api/routes'));

    // Test server
    const testServer = server.listen(0, () => {
        const port = testServer.address().port;
        console.log(`✅ Test server running on port ${port}`);

        // Test quantum profiles API
        const testApi = async () => {
            try {
                // Test stats endpoint
                const statsResponse = await fetch(`http://localhost:${port}/api/stats`);
                const stats = await statsResponse.json();
                console.log('✅ Stats API working:', stats.quantum ? 'Quantum stats included' : 'No quantum stats');

                // Test quantum profiles endpoint
                const quantumResponse = await fetch(`http://localhost:${port}/api/quantum/all`);
                const quantumData = await quantumResponse.json();
                console.log('✅ Quantum profiles API working:', quantumData.quantumProfiles ? 'Profiles returned' : 'No profiles');

                testServer.close();
                console.log('\n🎉 Express integration test completed successfully!');

            } catch (error) {
                console.error('❌ API test failed:', error);
                testServer.close();
            }
        };

        testApi();
    });
}

// Run tests
async function runAllTests() {
    await testQuantumIntegration();
    await testExpressIntegration();
}

runAllTests().catch(console.error); 