const BasePage = require('./BasePage');

class JuiceShopPage extends BasePage {
    
    constructor() {
        super();
        this.url = 'http://localhost:3000/';
        
        // Common Locators (you can add more as needed)
        this.searchBox = 'input[type="search"]';
        this.accountButton = 'button#navbarAccount';
        this.accountSpan = '//span[contains(text(), "Account")]'; // XPath for Account text
        this.loginButton = 'button#navbarLoginButton';
        this.loginButtonSpan = '//button//span[normalize-space()="Login"]'; // XPath for Login button
        this.emailInput = '//input[@id="email"]'; // XPath for email field
        this.passwordInput = '//input[@id="password"]'; // XPath for password field
        this.loginSubmitButton = '//span[text()=" Log in "]'; // XPath for login submit button
        this.firstAddToBasket = '//span[normalize-space()="Add to Basket"]'; // XPath for first Add to Basket button
        this.addToBasketSecond = '(//span[normalize-space()="Add to Basket"])[2]'; // XPath for second Add to Basket button
        this.yourBasket = '//span[normalize-space()="Your Basket"]'; // XPath for Your Basket text
        this.checkoutButton = '//span[normalize-space()="Checkout"]'; // XPath for Checkout button
        this.addNewAddress = '//span[normalize-space()="Add New Address"]'; // XPath for Add New Address button
        this.countryInput = '//input[@placeholder="Please provide a country."]'; // XPath for country field
        this.nameInput = '//input[@placeholder="Please provide a name."]'; // XPath for name field
        this.mobileInput = '//input[@placeholder="Please provide a mobile number."]'; // XPath for mobile number field
        this.zipCodeInput = '//input[@placeholder="Please provide a ZIP code."]'; // XPath for ZIP code field
        this.addressTextarea = '//textarea[@placeholder="Please provide an address."]'; // XPath for address textarea
        this.cityInput = '//input[@placeholder="Please provide a city."]'; // XPath for city field
        this.stateInput = '//input[@placeholder="Please provide a state."]'; // XPath for state field
        this.submitButton = '//span[normalize-space()="Submit"]'; // XPath for Submit button
        this.shoppingCart = 'button[aria-label="Show the shopping cart"]';
        this.dismissButton = 'button[aria-label="Close Welcome Banner"]';
        this.firstRadioButton = '(//input[@type="radio"])[1]'; // XPath for first radio button
        this.continueButton = '//span[text()="Continue"]'; // XPath for Continue button
        this.matRadioButton = '(//input[@type="radio"])[2]'; // XPath for second radio button (dynamic ID, so use index)
        this.addNewCardButton = '//mat-panel-title[normalize-space(text())="Add new card"]'; // XPath for Add new card button
        // Use generic selectors for dynamic IDs - find inputs in expanded card panel
        // After clicking "Add new card", the panel expands and inputs appear
        this.cardNameInput = "(//mat-expansion-panel[contains(@class, 'mat-expanded')]//input[@type='text'])[1]"; // First text input in expanded panel (card name)
        this.cardNumberInput = "(//mat-expansion-panel[contains(@class, 'mat-expanded')]//input[not(@type='hidden')])[2]"; // Second input (any type except hidden) in expanded panel (card number)
        this.cardExpirySelect = "(//mat-expansion-panel[contains(@class, 'mat-expanded')]//select)[1]"; // First select in expanded panel (expiry)
        this.cardExpiryYearSelect = "(//mat-expansion-panel[contains(@class, 'mat-expanded')]//select)[2]"; // Second select in expanded panel (expiry year) - using generic selector for dynamic ID
        this.cardSubmitButton = "//button[.//span[normalize-space()='Submit']]"; // XPath for card form submit button
        this.cardRadioButton = "(//input[@type='radio'])[3]"; // Third radio button (using generic selector for dynamic ID)
        this.cardContinueButton = "//span[normalize-space()='Continue']"; // XPath for continue button (already exists, but adding for clarity)
    }

    /**
     * Open Juice Shop homepage
     */
    open() {
        return super.open(this.url);
    }

    /**
     * Dismiss welcome banner if present
     */
    async dismissWelcomeBanner() {
        try {
            if (await this.isDisplayed(this.dismissButton)) {
                await this.click(this.dismissButton);
                await this.pause(500);
            }
        } catch (error) {
            // Banner might not be present, ignore
        }
    }

    /**
     * Click on Account button
     */
    async clickAccountButton() {
        await this.click(this.accountButton);
    }

    /**
     * Click on Account span (using XPath)
     */
    async clickAccountSpan() {
        await this.waitForExist(this.accountSpan, 15000);
        await this.waitForDisplayed(this.accountSpan, 15000);
        await this.scrollIntoView(this.accountSpan);
        await this.pause(500);
        // Use JavaScript click to avoid backdrop overlay interception
        const element = await this.getElement(this.accountSpan);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on Login button
     */
    async clickLoginButton() {
        await this.click(this.loginButton);
    }

    /**
     * Click on Login button span (using XPath)
     */
    async clickLoginButtonSpan() {
        await this.waitForDisplayed(this.loginButtonSpan);
        await this.click(this.loginButtonSpan);
    }

    /**
     * Click on Shopping Cart
     */
    async clickShoppingCart() {
        await this.waitForDisplayed(this.shoppingCart);
        await this.click(this.shoppingCart);
    }

    /**
     * Verify page is loaded
     */
    async verifyPageLoaded() {
        const title = await this.getTitle();
        return title.includes('OWASP Juice Shop') || title.includes('Juice Shop');
    }

    /**
     * Get page title
     */
    async getPageTitle() {
        return await this.getTitle();
    }

    /**
     * Enter email in login form
     * @param {String} email - Email address
     */
    async enterEmail(email) {
        await this.waitForDisplayed(this.emailInput);
        await this.setValue(this.emailInput, email);
    }

    /**
     * Enter password in login form
     * @param {String} password - Password
     */
    async enterPassword(password) {
        await this.waitForDisplayed(this.passwordInput);
        await this.setValue(this.passwordInput, password);
    }

    /**
     * Click on Login submit button
     */
    async clickLoginSubmitButton() {
        await this.waitForDisplayed(this.loginSubmitButton);
        await this.click(this.loginSubmitButton);
    }

    /**
     * Perform login
     * @param {String} email - Email address
     * @param {String} password - Password
     */
    async login(email, password) {
        await this.enterEmail(email);
        await this.enterPassword(password);
        // Use JavaScript click to avoid backdrop overlay interception
        await this.waitForDisplayed(this.loginSubmitButton);
        const element = await this.getElement(this.loginSubmitButton);
        await browser.execute((el) => el.click(), element);
        // Wait a bit for the form to submit
        await this.pause(1000);
    }

    /**
     * Click on second Add to Basket button
     */
    async clickAddToBasketSecond() {
        // First wait for at least one "Add to Basket" button to exist
        await this.waitForExist(this.firstAddToBasket, 20000);
        await this.pause(1000); // Wait for all products to load
        
        // Now try to find the second one
        await this.waitForExist(this.addToBasketSecond, 15000);
        await this.waitForDisplayed(this.addToBasketSecond, 15000);
        await this.scrollIntoView(this.addToBasketSecond);
        await this.pause(500);
        // Use JavaScript click to avoid backdrop overlay interception
        const element = await this.getElement(this.addToBasketSecond);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on Your Basket text
     */
    async clickYourBasket() {
        await this.waitForDisplayed(this.yourBasket);
        // Use JavaScript click to avoid backdrop overlay interception
        const element = await this.getElement(this.yourBasket);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on Checkout button
     */
    async clickCheckout() {
        await this.waitForDisplayed(this.checkoutButton);
        // Use JavaScript click to avoid backdrop overlay interception
        const element = await this.getElement(this.checkoutButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on Add New Address button
     */
    async clickAddNewAddress() {
        await this.waitForDisplayed(this.addNewAddress);
        // Use JavaScript click to avoid backdrop overlay interception
        const element = await this.getElement(this.addNewAddress);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Generate random valid data for address form
     */
    generateRandomAddressData() {
        const randomNum = Math.floor(Math.random() * 10000);
        const timestamp = Date.now();
        
        const countries = ['United States', 'India', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France'];
        const cities = ['New York', 'Mumbai', 'London', 'Toronto', 'Sydney', 'Berlin', 'Paris'];
        const states = ['New York', 'Maharashtra', 'England', 'Ontario', 'New South Wales', 'Berlin', 'Ile-de-France'];
        const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
        
        const randomCountry = countries[Math.floor(Math.random() * countries.length)];
        const randomCity = cities[Math.floor(Math.random() * cities.length)];
        const randomState = states[Math.floor(Math.random() * states.length)];
        const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        
        // Generate Indian phone number (10 digits, starting with 6, 7, 8, or 9)
        const firstDigit = [6, 7, 8, 9][Math.floor(Math.random() * 4)];
        const remainingDigits = Math.floor(100000000 + Math.random() * 900000000).toString().padStart(9, '0');
        const indianMobile = `${firstDigit}${remainingDigits}`;
        
        return {
            country: randomCountry,
            name: `${randomFirstName} ${randomLastName}`,
            mobile: indianMobile,
            zipCode: `${Math.floor(10000 + Math.random() * 90000)}`,
            address: `${Math.floor(100 + Math.random() * 900)} ${randomCity} Street, Apt ${Math.floor(1 + Math.random() * 100)}`,
            city: randomCity,
            state: randomState
        };
    }

    /**
     * Fill address form with random valid data
     */
    async fillAddressForm() {
        const addressData = this.generateRandomAddressData();
        
        // Fill country
        await this.waitForDisplayed(this.countryInput);
        await this.setValue(this.countryInput, addressData.country);
        await this.pause(500);
        
        // Fill name
        await this.waitForDisplayed(this.nameInput);
        await this.setValue(this.nameInput, addressData.name);
        await this.pause(500);
        
        // Fill mobile number
        await this.waitForDisplayed(this.mobileInput);
        await this.setValue(this.mobileInput, addressData.mobile);
        await this.pause(500);
        
        // Fill ZIP code
        await this.waitForDisplayed(this.zipCodeInput);
        await this.setValue(this.zipCodeInput, addressData.zipCode);
        await this.pause(500);
        
        // Fill address
        await this.waitForDisplayed(this.addressTextarea);
        await this.setValue(this.addressTextarea, addressData.address);
        await this.pause(500);
        
        // Fill city
        await this.waitForDisplayed(this.cityInput);
        await this.setValue(this.cityInput, addressData.city);
        await this.pause(500);
        
        // Fill state
        await this.waitForDisplayed(this.stateInput);
        await this.setValue(this.stateInput, addressData.state);
        await this.pause(500);
        
        return addressData;
    }

    /**
     * Click on Submit button
     */
    async clickSubmit() {
        await this.waitForDisplayed(this.submitButton);
        await this.scrollIntoView(this.submitButton);
        await this.pause(500);
        // Use JavaScript click to avoid click interception
        const element = await this.getElement(this.submitButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Complete address form submission
     */
    async fillAndSubmitAddressForm() {
        await this.fillAddressForm();
        await this.clickSubmit();
    }

    /**
     * Click on first radio button
     */
    async clickFirstRadioButton() {
        await this.waitForExist(this.firstRadioButton, 15000);
        await this.pause(1000);
        // Use JavaScript click for radio buttons as they might be hidden
        const element = await this.getElement(this.firstRadioButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on Continue button
     */
    async clickContinueButton() {
        await this.waitForDisplayed(this.continueButton);
        await this.scrollIntoView(this.continueButton);
        await this.pause(500);
        // Use JavaScript click to avoid cookie consent banner interception
        const element = await this.getElement(this.continueButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on mat radio button
     */
    async clickMatRadioButton() {
        await this.waitForExist(this.matRadioButton, 15000);
        await this.pause(1000);
        // Use JavaScript click for radio buttons as they might be hidden
        const element = await this.getElement(this.matRadioButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on Add new card button
     */
    async clickAddNewCardButton() {
        await this.waitForDisplayed(this.addNewCardButton);
        await this.scrollIntoView(this.addNewCardButton);
        await this.pause(500);
        await this.click(this.addNewCardButton);
    }

    /**
     * Generate random name with 5-10 letters
     */
    generateRandomName() {
        const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const length = Math.floor(Math.random() * 6) + 5; // Random length between 5-10
        let name = '';
        for (let i = 0; i < length; i++) {
            name += letters.charAt(Math.floor(Math.random() * letters.length));
        }
        return name;
    }

    /**
     * Generate random 16-digit card number (first digit not 0)
     */
    generateRandomCardNumber() {
        // First digit should be 1-9 (not 0)
        let cardNumber = Math.floor(Math.random() * 9 + 1).toString();
        // Remaining 15 digits can be 0-9
        for (let i = 0; i < 15; i++) {
            cardNumber += Math.floor(Math.random() * 10);
        }
        return cardNumber;
    }

    /**
     * Fill card name field with random name (5-10 letters)
     */
    async fillCardName() {
        await this.waitForExist(this.cardNameInput, 20000);
        await this.waitForDisplayed(this.cardNameInput, 20000);
        await this.scrollIntoView(this.cardNameInput);
        await this.pause(500);
        // Click on the text field first as requested
        await this.click(this.cardNameInput);
        await this.pause(500);
        const randomName = this.generateRandomName();
        await this.setValue(this.cardNameInput, randomName);
    }

    /**
     * Fill card number field with random 16-digit number
     */
    async fillCardNumber() {
        await this.waitForExist(this.cardNumberInput, 15000);
        await this.waitForDisplayed(this.cardNumberInput, 15000);
        await this.scrollIntoView(this.cardNumberInput);
        await this.pause(500);
        const randomCardNumber = this.generateRandomCardNumber();
        await this.setValue(this.cardNumberInput, randomCardNumber);
    }

    /**
     * Click on card expiry select dropdown, select an option and wait 5 seconds
     */
    async clickCardExpirySelect() {
        await this.waitForExist(this.cardExpirySelect, 15000);
        await this.waitForDisplayed(this.cardExpirySelect, 15000);
        await this.scrollIntoView(this.cardExpirySelect);
        await this.pause(500);
        
        // Select the first available option (index 1, as index 0 is usually empty/placeholder)
        const selectElement = await $(this.cardExpirySelect);
        await selectElement.selectByIndex(1);
        
        await this.pause(5000); // Wait 5 seconds as requested
    }

    /**
     * Select an option from expiry year dropdown
     */
    async selectExpiryYear() {
        await this.waitForExist(this.cardExpiryYearSelect, 15000);
        await this.waitForDisplayed(this.cardExpiryYearSelect, 15000);
        await this.scrollIntoView(this.cardExpiryYearSelect);
        await this.pause(500);
        
        // Select the first available option (index 1, as index 0 is usually empty/placeholder)
        const selectElement = await $(this.cardExpiryYearSelect);
        await selectElement.selectByIndex(1);
        
        // Scroll up after selecting expiry year to make radio button visible
        await browser.execute(() => {
            window.scrollTo(0, 0);
        });
        await this.pause(1000);
    }

    /**
     * Click on card form submit button
     */
    async clickCardSubmitButton() {
        await this.waitForDisplayed(this.cardSubmitButton);
        await this.scrollIntoView(this.cardSubmitButton);
        await this.pause(500);
        // Use JavaScript click to avoid click interception
        const element = await this.getElement(this.cardSubmitButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on card radio button
     */
    async clickCardRadioButton() {
        await this.waitForExist(this.cardRadioButton, 15000);
        await this.pause(1000);
        // Use JavaScript click for radio buttons as they might be hidden
        const element = await this.getElement(this.cardRadioButton);
        await browser.execute((el) => el.click(), element);
    }

    /**
     * Click on continue button and wait 5 seconds
     */
    async clickCardContinueButton() {
        await this.pause(2000); // Wait for page to update after radio button click
        await this.waitForDisplayed(this.cardContinueButton, 20000); // Increased timeout
        
        // Scroll down before clicking continue button
        await browser.execute(() => {
            window.scrollTo(0, document.body.scrollHeight);
        });
        await this.pause(1000);
        
        await this.scrollIntoView(this.cardContinueButton);
        await this.pause(500);
        // Use JavaScript click to avoid cookie consent banner interception
        const element = await this.getElement(this.cardContinueButton);
        await browser.execute((el) => el.click(), element);
        await this.pause(5000); // Wait 5 seconds as requested
    }
}

module.exports = JuiceShopPage;

