exports.config = {
    //
    // ====================
    // Runner Configuration
    // ====================
    runner: 'local',
    
    //
    // ==================
    // Specify Test Files
    // ==================
    specs: [
        './tests/**/*.test.js'
    ],
    
    //
    // ============
    // Capabilities
    // ============
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--start-maximized',
                '--disable-notifications'
                // '--headless' // Uncomment for headless mode
            ]
        }
    }],
    
    // Multiple browsers can be configured like this:
    // capabilities: [
    //     {
    //         browserName: 'chrome',
    //         'goog:chromeOptions': {
    //             args: ['--start-maximized']
    //         }
    //     },
    //     {
    //         browserName: 'firefox',
    //         'moz:firefoxOptions': {
    //             args: ['--start-maximized']
    //         }
    //     }
    // ],
    
    //
    // ===================
    // Test Configurations
    // ===================
    logLevel: 'info',
    bail: 0,
    baseUrl: 'https://www.google.com',
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,
    
    //
    // ===================
    // Test Framework
    // ===================
    framework: 'mocha',
    reporters: ['spec'],
    
    mochaOpts: {
        ui: 'bdd',
        timeout: 120000 // Increased timeout to 2 minutes for longer test execution
    },
    
    //
    // =====
    // Services
    // =====
    services: ['chromedriver'],
    
    // For Firefox, use:
    // services: ['geckodriver'],
    
    // For Edge, use:
    // services: ['edgedriver'],
    
    //
    // =====
    // Hooks
    // =====
    before: function (capabilities, specs) {
        // Add global chai expect
        global.expect = require('chai').expect;
    },
    
    beforeTest: function (test, context) {
        // Code to run before each test
    },
    
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
        // Code to run after each test
        if (error) {
            // Take screenshot on failure
            browser.takeScreenshot();
        }
    }
}

