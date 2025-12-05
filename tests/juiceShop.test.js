const JuiceShopPage = require('../src/pages/JuiceShopPage');
const fs = require('fs');
const path = require('path');

// Load user credentials from new-user.json
const userCredentials = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../new-user.json'), 'utf8')
);

describe('OWASP Juice Shop Tests', () => {
    let juiceShopPage;

    before(() => {
        juiceShopPage = new JuiceShopPage();
    });

    beforeEach(async () => {
        // Login before each test
        await juiceShopPage.open();
        // Wait for page to fully load - wait for document ready state
        await juiceShopPage.waitForPageLoad(15000);
        
        await juiceShopPage.dismissWelcomeBanner();
        await browser.pause(1000);
        
        // Navigate to login page
        await juiceShopPage.clickAccountSpan();
        // Wait for login button to appear
        await juiceShopPage.waitForElement(juiceShopPage.loginButtonSpan);
        await juiceShopPage.clickLoginButtonSpan();
        // Wait for login form to appear
        await juiceShopPage.waitForElement(juiceShopPage.emailInput);
        
        // Perform login with credentials from new-user.json
        await juiceShopPage.login(userCredentials.email, userCredentials.password);
        // Wait for login to complete - wait for URL to change from login page
        await juiceShopPage.waitUntil(async () => {
            const url = await browser.getUrl();
            return !url.includes('#/login') && url.includes('localhost:3000');
        }, { timeout: 10000, timeoutMsg: 'Login did not complete - still on login page' });
    });

    it('should add item to basket, checkout and add address', async () => {
        // Test will run after login in beforeEach
        await juiceShopPage.open();
        // Wait for page to fully load after login - wait for products to load
        await juiceShopPage.waitForPageLoad(15000);
        
        // Wait for at least one "Add to Basket" button to appear
        await juiceShopPage.waitForElement(juiceShopPage.firstAddToBasket, 20000);
        
        // Click on second Add to Basket button
        await juiceShopPage.clickAddToBasketSecond();
        // Wait for basket to update - wait for "Your Basket" to appear
        await juiceShopPage.waitForElement(juiceShopPage.yourBasket);
        
        // Click on Your Basket text
        await juiceShopPage.clickYourBasket();
        // Wait for checkout button to appear
        await juiceShopPage.waitForElement(juiceShopPage.checkoutButton);

        // Click on Checkout button
        await juiceShopPage.clickCheckout();
        // Wait for checkout page to load - wait for "Add New Address" button
        await juiceShopPage.waitForElement(juiceShopPage.addNewAddress);

        // Click on Add New Address button
        await juiceShopPage.clickAddNewAddress();
        // Wait for address form fields to appear
        await juiceShopPage.waitForElement(juiceShopPage.countryInput);

        // Fill and submit address form with random valid data
        await juiceShopPage.fillAndSubmitAddressForm();
        // Wait for radio buttons to exist after address submission (radio buttons are often hidden)
        await juiceShopPage.waitForExist(juiceShopPage.firstRadioButton, 10000);

        // Click on first radio button
        await juiceShopPage.clickFirstRadioButton();
        // Wait for continue button to be enabled/visible
        await juiceShopPage.waitForElement(juiceShopPage.continueButton, 5000);

        // Click on Continue button
        await juiceShopPage.clickContinueButton();
        // Wait for next step - wait for mat radio button (exists) or add new card button (displayed)
        await juiceShopPage.waitForAnyElementExist(
            [juiceShopPage.matRadioButton, juiceShopPage.addNewCardButton],
            10000,
            'Next step did not appear after continue'
        );

        // Click on mat radio button
        await juiceShopPage.clickMatRadioButton();
        // Wait for continue button or add new card button to appear
        await juiceShopPage.waitForAnyElementDisplayed(
            [juiceShopPage.continueButton, juiceShopPage.addNewCardButton],
            5000,
            'Continue or Add new card button did not appear'
        );

        // Click on Continue button again
        await juiceShopPage.clickContinueButton();
        // Wait for add new card button to appear
        await juiceShopPage.waitForElement(juiceShopPage.addNewCardButton);

        // Click on Add new card button
        await juiceShopPage.clickAddNewCardButton();
        // Wait for card form to expand and inputs to appear
        await juiceShopPage.waitForElement(juiceShopPage.cardNameInput, 20000);

        // Fill card name field with random name (5-10 letters)
        await juiceShopPage.fillCardName();
        // Wait for card number field to be ready
        await juiceShopPage.waitForElement(juiceShopPage.cardNumberInput);

        // Fill card number field with random 16-digit number
        await juiceShopPage.fillCardNumber();
        // Wait for expiry select to be ready
        await juiceShopPage.waitForElement(juiceShopPage.cardExpirySelect);

        // Click on card expiry select dropdown and select an option
        await juiceShopPage.clickCardExpirySelect();
        // Wait for expiry year select to be ready
        await juiceShopPage.waitForElement(juiceShopPage.cardExpiryYearSelect);

        // Select an option from expiry year dropdown
        await juiceShopPage.selectExpiryYear();
        // Wait for submit button to be ready
        await juiceShopPage.waitForElement(juiceShopPage.cardSubmitButton);

        // Click on card form submit button
        await juiceShopPage.clickCardSubmitButton();
        // Wait for card radio button to exist (radio buttons are often hidden)
        await juiceShopPage.waitForExist(juiceShopPage.cardRadioButton, 15000);

        // Click on card radio button
        await juiceShopPage.clickCardRadioButton();
        // Wait for continue button to appear after radio button selection
        await juiceShopPage.waitForElement(juiceShopPage.cardContinueButton);

        // Click on continue button and wait 5 seconds
        await juiceShopPage.clickCardContinueButton();
        // Wait for final page load/processing - wait for URL change or page element
        await juiceShopPage.waitForUrlContains('localhost:3000', 5000);
    });
});
