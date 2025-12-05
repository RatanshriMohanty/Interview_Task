/**
 * Base Page Object - All page objects should extend this class
 */
class BasePage {
    
    /**
     * Open a URL
     * @param {String} path - Path to navigate to (optional)
     */
    open(path = '') {
        return browser.url(path);
    }

    /**
     * Get page title
     */
    getTitle() {
        return browser.getTitle();
    }

    /**
     * Get current URL
     */
    getCurrentUrl() {
        return browser.getUrl();
    }

    /**
     * Click on an element
     * @param {String} selector - Element selector
     */
    click(selector) {
        return $(selector).click();
    }

    /**
     * Set value in input field
     * @param {String} selector - Element selector
     * @param {String} value - Value to set
     */
    setValue(selector, value) {
        return $(selector).setValue(value);
    }

    /**
     * Get text from element
     * @param {String} selector - Element selector
     */
    getText(selector) {
        return $(selector).getText();
    }

    /**
     * Get value from input element
     * @param {String} selector - Element selector
     */
    getValue(selector) {
        return $(selector).getValue();
    }

    /**
     * Check if element is displayed
     * @param {String} selector - Element selector
     */
    isDisplayed(selector) {
        return $(selector).isDisplayed();
    }

    /**
     * Check if element exists
     * @param {String} selector - Element selector
     */
    isExisting(selector) {
        return $(selector).isExisting();
    }

    /**
     * Wait for element to be displayed
     * @param {String} selector - Element selector
     * @param {Number} timeout - Timeout in milliseconds
     */
    waitForDisplayed(selector, timeout = 10000) {
        return $(selector).waitForDisplayed({ timeout });
    }

    /**
     * Wait for element to exist
     * @param {String} selector - Element selector
     * @param {Number} timeout - Timeout in milliseconds
     */
    waitForExist(selector, timeout = 10000) {
        return $(selector).waitForExist({ timeout });
    }

    /**
     * Wait for element to be clickable
     * @param {String} selector - Element selector
     * @param {Number} timeout - Timeout in milliseconds
     */
    waitForClickable(selector, timeout = 10000) {
        return $(selector).waitForClickable({ timeout });
    }

    /**
     * Wait for element to be visible (exists and displayed)
     * @param {String} selector - Element selector
     * @param {Number} timeout - Timeout in milliseconds
     * @param {Boolean} scrollIntoView - Whether to scroll element into view (default: false)
     */
    async waitForElementVisible(selector, timeout = 10000, scrollIntoView = false) {
        // First wait for element to exist
        await $(selector).waitForExist({ timeout });
        // Then wait for element to be displayed
        await $(selector).waitForDisplayed({ timeout });
        // Optionally scroll element into view
        if (scrollIntoView) {
            await $(selector).scrollIntoView();
        }
        return true;
    }

    /**
     * Wait for element with default timeout (simplified version)
     * @param {String} selector - Element selector
     * @param {Number} timeout - Timeout in milliseconds (default: 10000)
     * @param {Boolean} scrollIntoView - Whether to scroll element into view (default: false)
     */
    async waitForElement(selector, timeout = 10000, scrollIntoView = false) {
        return this.waitForElementVisible(selector, timeout, scrollIntoView);
    }

    /**
     * Get attribute value
     * @param {String} selector - Element selector
     * @param {String} attribute - Attribute name
     */
    getAttribute(selector, attribute) {
        return $(selector).getAttribute(attribute);
    }

    /**
     * Scroll to element
     * @param {String} selector - Element selector
     */
    scrollIntoView(selector) {
        return $(selector).scrollIntoView();
    }

    /**
     * Refresh page
     */
    refresh() {
        return browser.refresh();
    }

    /**
     * Go back
     */
    goBack() {
        return browser.back();
    }

    /**
     * Go forward
     */
    goForward() {
        return browser.forward();
    }

    /**
     * Switch to frame
     * @param {String} selector - Frame selector
     */
    switchToFrame(selector) {
        return browser.switchToFrame($(selector));
    }

    /**
     * Switch to default content
     */
    switchToDefaultContent() {
        return browser.switchToFrame(null);
    }

    /**
     * Execute JavaScript
     * @param {String} script - JavaScript code
     * @param {...any} args - Arguments
     */
    executeScript(script, ...args) {
        return browser.execute(script, ...args);
    }

    /**
     * Take screenshot
     * @param {String} filename - Screenshot filename
     */
    takeScreenshot(filename) {
        return browser.saveScreenshot(filename);
    }

    /**
     * Pause execution
     * @param {Number} milliseconds - Time to pause
     */
    pause(milliseconds) {
        return browser.pause(milliseconds);
    }

    /**
     * Get element
     * @param {String} selector - Element selector
     */
    getElement(selector) {
        return $(selector);
    }

    /**
     * Get multiple elements
     * @param {String} selector - Element selector
     */
    getElements(selector) {
        return $$(selector);
    }

    /**
     * Wait until condition is met
     * @param {Function} condition - Function that returns a boolean or Promise<boolean>
     * @param {Object} options - Options object with timeout and timeoutMsg
     * @param {Number} options.timeout - Timeout in milliseconds (default: 10000)
     * @param {String} options.timeoutMsg - Error message if timeout occurs
     */
    waitUntil(condition, options = {}) {
        const { timeout = 10000, timeoutMsg = 'Condition not met within timeout' } = options;
        return browser.waitUntil(condition, { timeout, timeoutMsg });
    }

    /**
     * Wait for page to load completely (document.readyState === 'complete')
     * @param {Number} timeout - Timeout in milliseconds (default: 15000)
     */
    async waitForPageLoad(timeout = 15000) {
        return this.waitUntil(async () => {
            const readyState = await browser.execute(() => document.readyState);
            return readyState === 'complete';
        }, { timeout, timeoutMsg: 'Page did not load completely' });
    }

    /**
     * Wait for URL to contain a specific string
     * @param {String} urlPart - Part of URL to check for
     * @param {Number} timeout - Timeout in milliseconds (default: 10000)
     */
    async waitForUrlContains(urlPart, timeout = 10000) {
        return this.waitUntil(async () => {
            const url = await browser.getUrl();
            return url.includes(urlPart);
        }, { timeout, timeoutMsg: `URL did not contain '${urlPart}' within timeout` });
    }

    /**
     * Wait for any of the given elements to be displayed
     * @param {Array<String>} selectors - Array of element selectors
     * @param {Number} timeout - Timeout in milliseconds (default: 10000)
     * @param {String} timeoutMsg - Custom timeout message
     */
    async waitForAnyElementDisplayed(selectors, timeout = 10000, timeoutMsg = 'None of the elements were displayed') {
        return this.waitUntil(async () => {
            for (const selector of selectors) {
                if (await this.isDisplayed(selector)) {
                    return true;
                }
            }
            return false;
        }, { timeout, timeoutMsg });
    }

    /**
     * Wait for any of the given elements to exist (not necessarily displayed)
     * @param {Array<String>} selectors - Array of element selectors
     * @param {Number} timeout - Timeout in milliseconds (default: 10000)
     * @param {String} timeoutMsg - Custom timeout message
     */
    async waitForAnyElementExist(selectors, timeout = 10000, timeoutMsg = 'None of the elements existed') {
        return this.waitUntil(async () => {
            for (const selector of selectors) {
                if (await this.isExisting(selector)) {
                    return true;
                }
            }
            return false;
        }, { timeout, timeoutMsg });
    }
}

module.exports = BasePage;
