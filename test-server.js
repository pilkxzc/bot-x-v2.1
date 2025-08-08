const http = require('http');

// Test function to check if server is running
function testServer() {
    console.log('🔍 Testing server connectivity...');
    
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/api/health',
        method: 'GET',
        timeout: 5000
    };

    const req = http.request(options, (res) => {
        console.log(`✅ Server responded with status: ${res.statusCode}`);
        console.log(`📋 Content-Type: ${res.headers['content-type']}`);
        
        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });
        
        res.on('end', () => {
            console.log('📄 Response body:', data);
            try {
                const jsonData = JSON.parse(data);
                console.log('✅ Valid JSON response:', jsonData);
            } catch (error) {
                console.log('❌ Not valid JSON:', error.message);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Request failed:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log('💡 Server is not running. Please start the server first.');
            console.log('💡 Try running: npm start');
        }
    });

    req.on('timeout', () => {
        console.error('⏰ Request timed out');
        req.destroy();
    });

    req.end();
}

// Test quantum endpoints
function testQuantumEndpoints() {
    console.log('\n🔍 Testing quantum endpoints...');
    
    const endpoints = [
        '/api/quantum/all',
        '/api/stats',
        '/api/status'
    ];

    endpoints.forEach((endpoint, index) => {
        setTimeout(() => {
            const options = {
                hostname: 'localhost',
                port: 3000,
                path: endpoint,
                method: 'GET',
                timeout: 5000
            };

            const req = http.request(options, (res) => {
                console.log(`\n${endpoint} - Status: ${res.statusCode}`);
                console.log(`${endpoint} - Content-Type: ${res.headers['content-type']}`);
                
                let data = '';
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    console.log(`${endpoint} - Response length: ${data.length}`);
                    if (data.length < 1000) {
                        console.log(`${endpoint} - Response:`, data);
                    } else {
                        console.log(`${endpoint} - Response (first 500 chars):`, data.substring(0, 500));
                    }
                    
                    if (res.statusCode === 404) {
                        console.log(`❌ ${endpoint} - Endpoint not found`);
                    } else if (res.statusCode === 200) {
                        console.log(`✅ ${endpoint} - Endpoint working`);
                    }
                });
            });

            req.on('error', (error) => {
                console.error(`${endpoint} - Request failed:`, error.message);
            });

            req.on('timeout', () => {
                console.error(`${endpoint} - Request timed out`);
                req.destroy();
            });

            req.end();
        }, index * 1000); // Stagger requests
    });
}

// Test if server is running on different ports
function testDifferentPorts() {
    console.log('\n🔍 Testing different ports...');
    
    const ports = [3000, 3001, 8080];
    
    ports.forEach(port => {
        const options = {
            hostname: 'localhost',
            port: port,
            path: '/api/health',
            method: 'GET',
            timeout: 3000
        };

        const req = http.request(options, (res) => {
            console.log(`✅ Port ${port} - Server responding (Status: ${res.statusCode})`);
        });

        req.on('error', (error) => {
            if (error.code === 'ECONNREFUSED') {
                console.log(`❌ Port ${port} - No server running`);
            } else {
                console.log(`❌ Port ${port} - Error: ${error.message}`);
            }
        });

        req.on('timeout', () => {
            console.log(`⏰ Port ${port} - Request timed out`);
            req.destroy();
        });

        req.end();
    });
}

console.log('🚀 Starting server tests...\n');
testServer();

setTimeout(() => {
    testQuantumEndpoints();
}, 2000);

setTimeout(() => {
    testDifferentPorts();
}, 8000); 