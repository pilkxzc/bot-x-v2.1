const crypto = require('crypto');
const logger = require('../utils/logger');

class FingerprintManager {
    constructor() {
        this.userAgents = {
            desktop: [
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0'
            ],
            mobile: [
                'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1.2 Mobile/15E148 Safari/604.1',
                'Mozilla/5.0 (Linux; Android 14; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
                'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1',
                'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
            ]
        };
        
        this.screenResolutions = [
            { width: 1920, height: 1080 },
            { width: 1366, height: 768 },
            { width: 1440, height: 900 },
            { width: 1536, height: 864 },
            { width: 2560, height: 1440 },
            { width: 3840, height: 2160 }
        ];
        
        this.timezones = [
            'America/New_York',
            'America/Los_Angeles',
            'Europe/London',
            'Europe/Paris',
            'Asia/Tokyo',
            'Australia/Sydney',
            'Europe/Kiev',
            'Europe/Moscow'
        ];
        
        this.languages = [
            'en-US,en;q=0.9',
            'en-GB,en;q=0.9',
            'es-ES,es;q=0.9,en;q=0.8',
            'fr-FR,fr;q=0.9,en;q=0.8',
            'de-DE,de;q=0.9,en;q=0.8',
            'it-IT,it;q=0.9,en;q=0.8',
            'pt-BR,pt;q=0.9,en;q=0.8',
            'ru-RU,ru;q=0.9,en;q=0.8'
        ];
    }

    generateFingerprint(profileId, type = 'desktop') {
        const fingerprint = {
            id: profileId,
            userAgent: this.getRandomUserAgent(type),
            screenResolution: this.getRandomScreenResolution(),
            timezone: this.getRandomTimezone(),
            language: this.getRandomLanguage(),
            platform: type === 'mobile' ? 'iPhone' : 'Win32',
            webdriver: false,
            plugins: this.generatePlugins(),
            canvas: this.generateCanvasFingerprint(),
            webgl: this.generateWebGLFingerprint(),
            audio: this.generateAudioFingerprint(),
            webrtc: this.generateWebRTCFingerprint(),
            fonts: this.generateFonts(),
            hardwareConcurrency: this.getRandomHardwareConcurrency(),
            deviceMemory: this.getRandomDeviceMemory(),
            maxTouchPoints: type === 'mobile' ? 5 : 0,
            doNotTrack: this.getRandomDoNotTrack(),
            colorDepth: 24,
            pixelDepth: 24,
            cookieEnabled: true,
            onLine: true,
            javaEnabled: false
        };

        logger.fingerprint(profileId, 'generated');
        return fingerprint;
    }

    getRandomUserAgent(type) {
        const agents = this.userAgents[type] || this.userAgents.desktop;
        return agents[Math.floor(Math.random() * agents.length)];
    }

    getRandomScreenResolution() {
        return this.screenResolutions[Math.floor(Math.random() * this.screenResolutions.length)];
    }

    getRandomTimezone() {
        return this.timezones[Math.floor(Math.random() * this.timezones.length)];
    }

    getRandomLanguage() {
        return this.languages[Math.floor(Math.random() * this.languages.length)];
    }

    getRandomHardwareConcurrency() {
        const cores = [2, 4, 6, 8, 12, 16];
        return cores[Math.floor(Math.random() * cores.length)];
    }

    getRandomDeviceMemory() {
        const memory = [2, 4, 8, 16, 32];
        return memory[Math.floor(Math.random() * memory.length)];
    }

    getRandomDoNotTrack() {
        const options = [null, '1', '0'];
        return options[Math.floor(Math.random() * options.length)];
    }

    generatePlugins() {
        const commonPlugins = [
            'PDF Viewer',
            'Chrome PDF Plugin',
            'Chrome PDF Viewer',
            'Native Client',
            'Widevine Content Decryption Module'
        ];
        
        const numPlugins = Math.floor(Math.random() * 3) + 2; // 2-4 плагіни
        const selectedPlugins = [];
        
        for (let i = 0; i < numPlugins; i++) {
            const plugin = commonPlugins[Math.floor(Math.random() * commonPlugins.length)];
            if (!selectedPlugins.includes(plugin)) {
                selectedPlugins.push(plugin);
            }
        }
        
        return selectedPlugins;
    }

    generateCanvasFingerprint() {
        // Генерація унікального canvas fingerprint
        const canvasData = crypto.randomBytes(32).toString('hex');
        return {
            hash: canvasData,
            width: 300,
            height: 150
        };
    }

    generateWebGLFingerprint() {
        const vendors = ['Google Inc. (Intel)', 'Google Inc. (NVIDIA)', 'Google Inc. (AMD)'];
        const renderers = [
            'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)',
            'ANGLE (NVIDIA, NVIDIA GeForce GTX 1060 Direct3D11 vs_5_0 ps_5_0)',
            'ANGLE (AMD, AMD Radeon RX 580 Direct3D11 vs_5_0 ps_5_0)'
        ];
        
        return {
            vendor: vendors[Math.floor(Math.random() * vendors.length)],
            renderer: renderers[Math.floor(Math.random() * renderers.length)],
            version: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)',
            shadingLanguageVersion: 'WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)',
            extensions: [
                'ANGLE_instanced_arrays',
                'EXT_blend_minmax',
                'EXT_color_buffer_half_float',
                'EXT_disjoint_timer_query',
                'EXT_float_blend',
                'EXT_frag_depth',
                'EXT_shader_texture_lod',
                'EXT_texture_compression_bptc',
                'EXT_texture_compression_rgtc',
                'EXT_texture_filter_anisotropic',
                'OES_element_index_uint',
                'OES_standard_derivatives',
                'OES_texture_float',
                'OES_texture_float_linear',
                'OES_texture_half_float',
                'OES_texture_half_float_linear',
                'OES_vertex_array_object',
                'WEBGL_color_buffer_float',
                'WEBGL_compressed_texture_s3tc',
                'WEBGL_compressed_texture_s3tc_srgb',
                'WEBGL_debug_renderer_info',
                'WEBGL_debug_shaders',
                'WEBGL_depth_texture',
                'WEBGL_draw_buffers',
                'WEBGL_lose_context',
                'WEBGL_multi_draw'
            ]
        };
    }

    generateAudioFingerprint() {
        return {
            sampleRate: 44100,
            channelCount: 2,
            channelCountMode: 'explicit',
            channelInterpretation: 'speakers',
            maxChannelCount: 2,
            numberOfInputs: 1,
            numberOfOutputs: 1,
            state: 'running',
            contextState: 'running'
        };
    }

    generateWebRTCFingerprint() {
        return {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ],
            iceCandidatePoolSize: 0,
            bundlePolicy: 'balanced',
            rtcpMuxPolicy: 'require',
            iceTransportPolicy: 'all',
            iceCandidatePoolSize: 0
        };
    }

    generateFonts() {
        const commonFonts = [
            'Arial',
            'Arial Black',
            'Arial Unicode MS',
            'Calibri',
            'Cambria',
            'Cambria Math',
            'Comic Sans MS',
            'Courier',
            'Courier New',
            'Georgia',
            'Helvetica',
            'Impact',
            'Times',
            'Times New Roman',
            'Trebuchet MS',
            'Verdana'
        ];
        
        const numFonts = Math.floor(Math.random() * 5) + 10; // 10-14 шрифтів
        const selectedFonts = [];
        
        for (let i = 0; i < numFonts; i++) {
            const font = commonFonts[Math.floor(Math.random() * commonFonts.length)];
            if (!selectedFonts.includes(font)) {
                selectedFonts.push(font);
            }
        }
        
        return selectedFonts;
    }

    // Генерація скриптів для ін'єкції в браузер
    generateInjectionScripts(fingerprint) {
        return {
            // Приховування webdriver
            webdriverScript: `
                Object.defineProperty(navigator, 'webdriver', {
                    get: () => undefined,
                });
                
                // Приховування автоматизації
                delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
                delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
                delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
            `,
            
            // Емуляція canvas
            canvasScript: `
                const originalGetContext = HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext = function(type, ...args) {
                    const context = originalGetContext.call(this, type, ...args);
                    if (type === '2d') {
                        const originalFillText = context.fillText;
                        context.fillText = function(...args) {
                            // Додаємо мікроскопічні варіації
                            args[1] += Math.random() * 0.1;
                            args[2] += Math.random() * 0.1;
                            return originalFillText.apply(this, args);
                        };
                    }
                    return context;
                };
            `,
            
            // Емуляція WebGL
            webglScript: `
                const getParameter = WebGLRenderingContext.prototype.getParameter;
                WebGLRenderingContext.prototype.getParameter = function(parameter) {
                    if (parameter === 37445) {
                        return '${fingerprint.webgl.vendor}';
                    }
                    if (parameter === 37446) {
                        return '${fingerprint.webgl.renderer}';
                    }
                    return getParameter.call(this, parameter);
                };
            `,
            
            // Емуляція AudioContext
            audioScript: `
                const originalAudioContext = window.AudioContext || window.webkitAudioContext;
                window.AudioContext = window.webkitAudioContext = function(...args) {
                    const context = new originalAudioContext(...args);
                    Object.defineProperty(context, 'sampleRate', {
                        get: () => ${fingerprint.audio.sampleRate}
                    });
                    return context;
                };
            `,
            
            // Емуляція WebRTC
            webrtcScript: `
                const originalGetUserMedia = navigator.mediaDevices.getUserMedia;
                navigator.mediaDevices.getUserMedia = function(constraints) {
                    return new Promise((resolve, reject) => {
                        // Додаємо затримку для більш реалістичної поведінки
                        setTimeout(() => {
                            originalGetUserMedia.call(this, constraints)
                                .then(resolve)
                                .catch(reject);
                        }, Math.random() * 100);
                    });
                };
            `,
            
            // Емуляція navigator властивостей
            navigatorScript: `
                Object.defineProperty(navigator, 'hardwareConcurrency', {
                    get: () => ${fingerprint.hardwareConcurrency}
                });
                
                Object.defineProperty(navigator, 'deviceMemory', {
                    get: () => ${fingerprint.deviceMemory}
                });
                
                Object.defineProperty(navigator, 'maxTouchPoints', {
                    get: () => ${fingerprint.maxTouchPoints}
                });
                
                Object.defineProperty(navigator, 'doNotTrack', {
                    get: () => ${fingerprint.doNotTrack ? `'${fingerprint.doNotTrack}'` : 'null'}
                });
                
                Object.defineProperty(navigator, 'platform', {
                    get: () => '${fingerprint.platform}'
                });
                
                Object.defineProperty(navigator, 'language', {
                    get: () => '${fingerprint.language.split(',')[0]}'
                });
                
                Object.defineProperty(navigator, 'languages', {
                    get: () => ['${fingerprint.language.split(',')[0]}']
                });
            `,
            
            // Емуляція screen властивостей
            screenScript: `
                Object.defineProperty(screen, 'width', {
                    get: () => ${fingerprint.screenResolution.width}
                });
                
                Object.defineProperty(screen, 'height', {
                    get: () => ${fingerprint.screenResolution.height}
                });
                
                Object.defineProperty(screen, 'availWidth', {
                    get: () => ${fingerprint.screenResolution.width}
                });
                
                Object.defineProperty(screen, 'availHeight', {
                    get: () => ${fingerprint.screenResolution.height - 40}
                });
                
                Object.defineProperty(screen, 'colorDepth', {
                    get: () => ${fingerprint.colorDepth}
                });
                
                Object.defineProperty(screen, 'pixelDepth', {
                    get: () => ${fingerprint.pixelDepth}
                });
            `,
            
            // Емуляція часового поясу
            timezoneScript: `
                Object.defineProperty(Intl, 'DateTimeFormat', {
                    get: () => {
                        const original = Intl.DateTimeFormat;
                        return function(...args) {
                            if (args.length === 0) {
                                args = ['en-US', { timeZone: '${fingerprint.timezone}' }];
                            }
                            return new original(...args);
                        };
                    }
                });
            `
        };
    }

    // Отримання всіх скриптів для ін'єкції
    getAllInjectionScripts(fingerprint) {
        const scripts = this.generateInjectionScripts(fingerprint);
        return Object.values(scripts).join('\n\n');
    }
}

module.exports = FingerprintManager; 