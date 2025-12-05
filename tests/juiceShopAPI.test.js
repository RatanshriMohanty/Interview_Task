const axios = require('axios');
const chai = require('chai');
const expect = chai.expect;
const fs = require('fs');
const path = require('path');

// Load user credentials from new-user.json
const userCredentials = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../new-user.json'), 'utf8')
);

// Base URL for Juice Shop API
const BASE_URL = 'http://localhost:3000';

/**
 * Generate random name with 5-10 letters
 */
function generateRandomName() {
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
function generateRandomCardNumber() {
    // First digit should be 1-9 (not 0)
    let cardNumber = Math.floor(Math.random() * 9 + 1).toString();
    // Remaining 15 digits can be 0-9
    for (let i = 0; i < 15; i++) {
        cardNumber += Math.floor(Math.random() * 10);
    }
    return cardNumber;
}

/**
 * Generate random expiry month (1-12)
 */
function generateRandomExpiryMonth() {
    return Math.floor(Math.random() * 12) + 1;
}

/**
 * Generate random expiry year (current year to 10 years ahead)
 * Returns as 4-digit year string
 */
function generateRandomExpiryYear() {
    const currentYear = new Date().getFullYear();
    // Generate year between current year and 10 years ahead
    const year = currentYear + Math.floor(Math.random() * 10) + 1;
    return year.toString();
}

describe('OWASP Juice Shop API Tests', () => {
    let authToken;
    let userId;
    let axiosInstance; // Axios instance with cookies

    before(async () => {
        // Create axios instance that will handle cookies automatically
        axiosInstance = axios.create({
            baseURL: BASE_URL,
            withCredentials: true, // Important: enables cookie handling
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // Login via API to get authentication token and cookies
        try {
            const loginResponse = await axiosInstance.post('/rest/user/login', {
                email: userCredentials.email,
                password: userCredentials.password
            });

            expect(loginResponse.status).to.equal(200);
            
            // Juice Shop returns authentication object with token
            if (loginResponse.data.authentication) {
                authToken = loginResponse.data.authentication.token;
                userId = loginResponse.data.authentication.bid || loginResponse.data.authentication.id;
            } else if (loginResponse.data.token) {
                // Alternative format
                authToken = loginResponse.data.token;
                userId = loginResponse.data.id;
            } else {
                throw new Error('Token not found in login response');
            }

            expect(authToken).to.exist;
            console.log('Login successful. Token obtained.');
            console.log('Cookies will be automatically handled by axios instance.');
        } catch (error) {
            console.error('Login failed:', error.response?.data || error.message);
            if (error.response) {
                console.error('Response status:', error.response.status);
                console.error('Response data:', JSON.stringify(error.response.data, null, 2));
            }
            throw error;
        }
    });

    it('should add unique card details via API', async () => {
        // Generate unique card details
        const cardName = generateRandomName();
        const cardNumber = generateRandomCardNumber();
        const expiryMonth = generateRandomExpiryMonth();
        const expiryYear = generateRandomExpiryYear();

        console.log(`Adding card with details:`);
        console.log(`- Name: ${cardName}`);
        console.log(`- Card Number: ${cardNumber}`);
        console.log(`- Expiry: ${expiryMonth}/${expiryYear}`);

        // Prepare card data
        // Use current year + 1 to ensure it's always future (4-digit year)
        const currentYear = new Date().getFullYear(); // 4-digit year (e.g., 2024)
        const yearValue = parseInt(expiryYear);
        // Always use future year - if generated year is less than or equal to current year, use currentYear + 1
        const validYear = yearValue > currentYear ? yearValue : currentYear + 1; // Always future year (4-digit)
        
        // Try different field name and format variations
        const year2Digit = parseInt(validYear.toString().slice(-2)); // Last 2 digits as number
        const cardDataVariations = [
            {
                fullName: cardName,
                cardNum: cardNumber,
                expMonth: expiryMonth.toString().padStart(2, '0'),
                expYear: year2Digit // 2-digit year as number (e.g., 25 for 2025) - MOST COMMON FORMAT
            },
            {
                fullName: cardName,
                cardNum: cardNumber,
                expMonth: expiryMonth.toString().padStart(2, '0'),
                expYear: validYear // 4-digit year as number
            },
            {
                fullName: cardName,
                cardNum: cardNumber,
                expMonth: expiryMonth.toString().padStart(2, '0'),
                expiryYear: validYear // Alternative field name with 4-digit
            },
            {
                fullName: cardName,
                cardNum: cardNumber,
                expMonth: expiryMonth.toString().padStart(2, '0'),
                expYear: validYear.toString().slice(-2) // 2-digit year as string
            }
        ];
        
        let cardData = cardDataVariations[0]; // Start with first variation
        console.log(`Card data being sent:`, JSON.stringify(cardData, null, 2));

        try {
            // Add card via API
            // Try different possible endpoints
            let addCardResponse;
            const endpoints = [
                '/api/Cards',
                '/rest/cards',
                '/api/cards'
            ];

            let success = false;
            let lastError;

            // Try different card data variations
            for (const dataVariation of cardDataVariations) {
                for (const endpoint of endpoints) {
                    try {
                        addCardResponse = await axiosInstance.post(endpoint, dataVariation);
                        success = true;
                        cardData = dataVariation; // Update cardData to successful variation
                        break;
                    } catch (err) {
                        lastError = err;
                        // Try with token in header as fallback
                        try {
                            addCardResponse = await axiosInstance.post(endpoint, dataVariation, {
                                headers: {
                                    'Authorization': `Bearer ${authToken}`
                                }
                            });
                            success = true;
                            cardData = dataVariation; // Update cardData to successful variation
                            break;
                        } catch (err2) {
                            lastError = err2;
                        }
                    }
                    if (success) break;
                }
                if (success) break;
            }

            if (!success) {
                throw lastError || new Error('Failed to add card with all endpoint combinations');
            }

            // Verify response (status can be 200 or 201)
            expect([200, 201]).to.include(addCardResponse.status);
            
            // Verify card was added
            const responseData = addCardResponse.data;
            if (responseData.data) {
                // Check if response has card data
                if (responseData.data.fullName || responseData.data.cardNum) {
                    if (responseData.data.fullName) {
                        expect(responseData.data.fullName).to.equal(cardName);
                    }
                    if (responseData.data.cardNum) {
                        // Handle both string and number formats
                        const returnedCardNum = responseData.data.cardNum.toString();
                        expect(returnedCardNum).to.equal(cardNumber);
                    }
                }
            } else if (responseData.fullName || responseData.cardNum) {
                // Response data is directly in response
                if (responseData.fullName) {
                    expect(responseData.fullName).to.equal(cardName);
                }
                if (responseData.cardNum) {
                    // Handle both string and number formats
                    const returnedCardNum = responseData.cardNum.toString();
                    expect(returnedCardNum).to.equal(cardNumber);
                }
            }

            console.log('Card added successfully via API');
            console.log('Response:', JSON.stringify(addCardResponse.data, null, 2));
        } catch (error) {
            console.error('Failed to add card:', error.response?.data || error.message);
            if (error.response) {
                console.error('Response status:', error.response.status);
                console.error('Response data:', JSON.stringify(error.response.data, null, 2));
            }
            throw error;
        }
    });

    it('should add multiple unique cards via API', async () => {
        const numberOfCards = 3;
        const addedCards = [];

        for (let i = 0; i < numberOfCards; i++) {
            // Generate unique card details for each card
            const cardName = generateRandomName();
            const cardNumber = generateRandomCardNumber();
            const expiryMonth = generateRandomExpiryMonth();
            const expiryYear = generateRandomExpiryYear();

            // Ensure year is always future - use EXACT same logic as first test
            const currentYear = new Date().getFullYear(); // 4-digit year (e.g., 2025)
            const yearValue = parseInt(expiryYear);
            // Always use future year - if generated year is less than or equal to current year, use currentYear + 1
            const validYear = yearValue > currentYear ? yearValue : currentYear + 1; // Always future year (4-digit) - SAME AS FIRST TEST
            // Convert to 2-digit year format (last 2 digits as number) for API
            const year2Digit = parseInt(validYear.toString().slice(-2));
            
            // Add small delay between requests to avoid any rate limiting issues
            if (i > 0) {
                await new Promise(resolve => setTimeout(resolve, 500)); // 500ms delay
            }
            
            console.log(`Card ${i + 1} - Current Year: ${currentYear}, Valid Year (4-digit): ${validYear}, Year 2-digit: ${year2Digit}`);
            
            // Try different field name and format variations (EXACT same as first test)
            const cardDataVariations = [
                {
                    fullName: cardName,
                    cardNum: cardNumber,
                    expMonth: expiryMonth.toString().padStart(2, '0'),
                    expYear: year2Digit // 2-digit year as number 
                },
                {
                    fullName: cardName,
                    cardNum: cardNumber,
                    expMonth: expiryMonth.toString().padStart(2, '0'),
                    expYear: validYear // 4-digit year as number
                },
                {
                    fullName: cardName,
                    cardNum: cardNumber,
                    expMonth: expiryMonth.toString().padStart(2, '0'),
                    expiryYear: validYear // Alternative field name with 4-digit
                },
                {
                    fullName: cardName,
                    cardNum: cardNumber,
                    expMonth: expiryMonth.toString().padStart(2, '0'),
                    expYear: validYear.toString().slice(-2) // 2-digit year as string
                }
            ];
            
            let cardData = cardDataVariations[0]; // Start with first variation

            try {
                // Try different possible endpoints (same as first test)
                let addCardResponse;
                const endpoints = [
                    '/api/Cards',
                    '/rest/cards',
                    '/api/cards'
                ];
                
                let success = false;
                let lastError;

                // Try different data variations and endpoints (same approach as first test)
                for (const dataVariation of cardDataVariations) {
                    for (const endpoint of endpoints) {
                        try {
                            // Use axiosInstance which has cookies from login
                            addCardResponse = await axiosInstance.post(endpoint, dataVariation);
                            success = true;
                            cardData = dataVariation; // Update to successful variation
                            break;
                        } catch (err) {
                            lastError = err;
                            // Try with token in header as fallback
                            try {
                                addCardResponse = await axiosInstance.post(endpoint, dataVariation, {
                                    headers: {
                                        'Authorization': `Bearer ${authToken}`
                                    }
                                });
                                success = true;
                                cardData = dataVariation; // Update to successful variation
                                break;
                            } catch (err2) {
                                lastError = err2;
                            }
                        }
                        if (success) break;
                    }
                    if (success) break;
                }

                if (!success) {
                    console.error(`All endpoints and data variations failed for card ${i + 1}. Last error:`, lastError?.response?.data || lastError?.message);
                    throw lastError || new Error('Failed to add card');
                }

                expect([200, 201]).to.include(addCardResponse.status);

                addedCards.push({
                    name: cardName,
                    number: cardNumber,
                    expiry: `${expiryMonth}/${expiryYear}`
                });

                console.log(`Card ${i + 1} added successfully: ${cardName} - ${cardNumber}`);
            } catch (error) {
                console.error(`Failed to add card ${i + 1}:`, error.response?.data || error.message);
                throw error;
            }
        }

        console.log(`\nSuccessfully added ${addedCards.length} unique cards:`);
        addedCards.forEach((card, index) => {
            console.log(`${index + 1}. ${card.name} - ${card.number} (${card.expiry})`);
        });
    });
});

