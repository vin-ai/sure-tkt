import { chromium as playwrightChromium } from 'playwright-extra';
import stealth from 'puppeteer-extra-plugin-stealth';
import type { Browser, Page } from 'playwright';
import { BookingConfig, Credentials } from './types';
import { CaptchaSolver } from './captchaSolver';

// Apply stealth plugin to evade bot detection
playwrightChromium.use(stealth());

export class IRCTCBooking {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private readonly baseURL = 'https://www.irctc.co.in';
  private captchaSolver: CaptchaSolver;

  constructor() {
    this.captchaSolver = new CaptchaSolver();
  }

  async initialize() {
    console.log('🚀 Initializing browser with stealth mode...');
    
    // Use headless mode by default for environments without display
    // Set HEADLESS=false in .env to run with visible browser (requires X server)
    const isHeadless = process.env.HEADLESS !== 'false';
    
    console.log(`   Browser mode: ${isHeadless ? 'headless (stealth)' : 'headed (stealth)'}`);
    
    this.browser = await playwrightChromium.launch({
      headless: isHeadless,
      slowMo: 100, // Slow down actions for better reliability
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process',
        '--disable-features=VizDisplayCompositor',
        '--window-size=1920,1080',
        '--start-maximized',
        '--disable-blink-features=AutomationControlled'
      ]
    });
    
    const context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      locale: 'en-IN',
      timezoneId: 'Asia/Kolkata',
      permissions: ['geolocation'],
      geolocation: { latitude: 28.6139, longitude: 77.2090 }, // New Delhi
      javaScriptEnabled: true,
      colorScheme: 'light',
      deviceScaleFactor: 1
    });
    
    // Additional anti-detection (stealth plugin handles most, but these help)
    await context.addInitScript(() => {
      // Chrome runtime
      (window as any).chrome = {
        runtime: {},
        loadTimes: function() {},
        csi: function() {},
        app: {}
      };
      
      // More realistic plugins array
      Object.defineProperty(navigator, 'plugins', {
        get: () => [
          { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
          { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai', description: '' },
          { name: 'Native Client', filename: 'internal-nacl-plugin', description: '' }
        ]
      });
      
      // Permissions API
      const originalQuery = window.navigator.permissions.query;
      window.navigator.permissions.query = (parameters: any) => (
        parameters.name === 'notifications' ?
          Promise.resolve({ state: Notification.permission } as PermissionStatus) :
          originalQuery(parameters)
      );
    });
    
    this.page = await context.newPage();
    console.log('✅ Browser initialized with stealth mode');
  }

  async login(credentials: Credentials) {
    if (!this.page) throw new Error('Browser not initialized');
    
    console.log('🔐 Logging in to IRCTC...');
    
    try {
      // Navigate to IRCTC homepage
      console.log('   Navigating to IRCTC...');
      await this.page.goto(this.baseURL, { 
        waitUntil: 'domcontentloaded',
        timeout: 60000 
      });
      
      // Wait for the Angular/React app to render - IRCTC needs time
      console.log('   Waiting for Angular app to load (this may take 10-15 seconds)...');
      
      // Wait for page load
      await this.page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
      
      // Wait for network to be mostly idle
      await this.page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {
        console.log('   Note: networkidle timeout (normal for IRCTC)');
      });
      
      // Wait a generous amount of time for JavaScript to execute
      await this.page.waitForTimeout(10000);
      
      // Wait for Angular to be ready (look for ng- attributes or app-root)
      await this.page.waitForSelector('app-root, [ng-version], body', { timeout: 15000 }).catch(() => {});
      
      // Additional wait for dynamic content
      await this.page.waitForTimeout(5000);
      
      // Check if elements loaded
      const hasElements = await this.page.evaluate(() => {
        return document.querySelectorAll('a').length > 0 || document.querySelectorAll('button').length > 0;
      });
      console.log(`   Page has elements: ${hasElements}`);
      
      // Take screenshot to see what we're working with
      await this.page.screenshot({ path: 'debug-homepage.png', fullPage: true });
      console.log('   Screenshot saved: debug-homepage.png');

      // Check for Access Denied/WAF block generic text
      const pageText = await this.page.textContent('body').catch(() => '');
      if (pageText && (pageText.includes('Access Denied') || pageText.includes('You don\'t have permission'))) {
        console.error('\n❌ CRITICAL: Akamai WAF blocked the request (Access Denied).');
        console.error('   This happens because the headless browser was detected.');
        console.error('   👉 FIX: Use "npm run start:display" to run with a virtual display.\n');
      }
      
      // If still no elements, the page might be blocked or not loading
      if (!hasElements) {
        console.log('   ⚠️  Page appears empty, trying alternative approach...');
        
        // Try reloading with a different strategy
        await this.page.goto('https://www.irctc.co.in/nget/train-search', {
          waitUntil: 'load',
          timeout: 60000
        });
        await this.page.waitForTimeout(10000);
        
        const hasElementsNow = await this.page.evaluate(() => {
          return document.querySelectorAll('a').length > 0;
        });
        
        if (!hasElementsNow) {
          console.log('   ⚠️  Page still empty - this might be a bot detection issue');
          await this.page.screenshot({ path: 'debug-empty-page.png', fullPage: true });
          console.log('   Try running with HEADLESS=false or check debug-empty-page.png');
        }
      }
      
      // Check if login form is already visible (sometimes IRCTC shows it directly)
      const usernameVisible = await this.page.isVisible('input[placeholder*="User Name"], input[id*="userId"]').catch(() => false);
      
      if (!usernameVisible) {
        // Need to click LOGIN button first
        console.log('   Looking for login button...');
        
        // Try multiple selectors and approaches
        const loginSelectors = [
          { selector: 'a.search_btn.loginText', desc: 'loginText class' },
          { selector: 'a:has-text("LOGIN")', desc: 'text LOGIN' },
          { selector: 'button:has-text("LOGIN")', desc: 'button LOGIN' },
          { selector: 'a:has-text("SIGN IN")', desc: 'text SIGN IN' },
          { selector: 'button:has-text("SIGN IN")', desc: 'button SIGN IN' },
          { selector: 'a[href*="login"]', desc: 'href login' },
          { selector: 'text=LOGIN', desc: 'exact text' },
          { selector: 'text=SIGN IN', desc: 'exact text SIGN IN' },
          { selector: '.search_btn', desc: 'search_btn class' },
          { selector: '[class*="login"]', desc: 'class contains login' },
          { selector: 'div.h_head_right a', desc: 'header right link' },
          { selector: 'header a', desc: 'any header link' }
        ];
        
        let loginClicked = false;
        
        for (const { selector, desc } of loginSelectors) {
          try {
            console.log(`   Trying: ${desc} (${selector})`);
            const elements = await this.page.$$(selector);
            
            for (const element of elements) {
              const text = await element.textContent().catch(() => '');
              const isVisible = await element.isVisible().catch(() => false);
              
              console.log(`     Found element with text: "${text?.trim()}", visible: ${isVisible}`);
              
              if (isVisible && (text?.toUpperCase().includes('LOGIN') || text?.toUpperCase().includes('SIGN IN') || selector.includes('login'))) {
                await element.click();
                loginClicked = true;
                console.log(`   ✓ Login button clicked (${desc})`);
                await this.page.waitForTimeout(2000);
                break;
              }
            }
            
            if (loginClicked) break;
          } catch (e: any) {
            // Try next selector
            console.log(`     Failed: ${e?.message || 'unknown error'}`);
          }
        }
        
        if (!loginClicked) {
          // As a last resort, try navigating directly to login page
          console.log('   Trying direct navigation to login page...');
          await this.page.goto('https://www.irctc.co.in/nget/train-search', {
            waitUntil: 'domcontentloaded',
            timeout: 30000
          });
          await this.page.waitForTimeout(3000);
          
          // Try clicking login again on this page
          try {
            await this.page.click('a:has-text("LOGIN")');
            loginClicked = true;
            console.log('   ✓ Login clicked on train search page');
          } catch (e) {
            // Take final screenshot
            await this.page.screenshot({ path: 'debug-login-not-found.png', fullPage: true });
            console.error('   ❌ Could not find LOGIN button anywhere');
            throw new Error('Could not find LOGIN button. Screenshot saved to debug-login-not-found.png');
          }
        }
        
        await this.page.waitForTimeout(2000);
      } else {
        console.log('   ✓ Login form already visible, skipping button click');
      }
      
      // Wait for login modal/form to appear
      console.log('   Waiting for login form...');
      
      // Based on actual IRCTC HTML structure - Username field
      const usernameSelectors = [
        'input[formcontrolname="userid"]',        // Primary: Angular form control
        'input[placeholder="User Name"]',         // Exact placeholder match
        'input.input-box[type="text"]',           // Class-based
        'input[id*="userId"]',                    // Partial ID match
        'input[type="text"]:first-of-type'        // First text input
      ];
      
      let usernameField = null;
      for (const selector of usernameSelectors) {
        try {
          await this.page.waitForSelector(selector, { timeout: 3000, state: 'visible' });
          usernameField = await this.page.$(selector);
          if (usernameField) {
            console.log(`   ✓ Found username field: ${selector}`);
            break;
          }
        } catch (e) {
          // Try next selector
        }
      }
      
      if (!usernameField) {
        await this.page.screenshot({ path: 'debug-no-username-field.png', fullPage: true });
        throw new Error('Could not find username input field. Check debug-no-username-field.png');
      }
      
      // Enter username
      console.log('   Entering username...');
      await usernameField.click(); // Focus first
      await usernameField.fill('');
      await usernameField.type(credentials.username, { delay: 100 });
      console.log('   ✓ Username entered');
      
      await this.page.waitForTimeout(500);
      
      // Enter password - Based on actual IRCTC HTML
      console.log('   Entering password...');
      const passwordSelectors = [
        'input[formcontrolname="password"]',      // Primary: Angular form control
        'input[placeholder="Password"]',          // Exact placeholder
        'input.input-box[type="password"]',       // Class + type
        'input[type="password"]'                  // Fallback
      ];
      
      let passwordEntered = false;
      for (const selector of passwordSelectors) {
        try {
          const field = await this.page.$(selector);
          if (field && await field.isVisible()) {
            await field.click(); // Focus
            await field.fill('');
            await field.type(credentials.password, { delay: 100 });
            console.log(`   ✓ Password entered (${selector})`);
            passwordEntered = true;
            break;
          }
        } catch (e) {
          // Try next selector
        }
      }
      
      if (!passwordEntered) {
        await this.page.screenshot({ path: 'debug-no-password-field.png', fullPage: true });
        throw new Error('Could not find password field. Check debug-no-password-field.png');
      }
      
      await this.page.waitForTimeout(1000);
      
      // Handle captcha
      console.log('🔍 Processing captcha...');
      
      if (this.captchaSolver.isAvailable()) {
        console.log(`   Using ${this.captchaSolver.getActiveSolver()} for captcha solving`);
        
        try {
          // Find captcha image - Based on actual IRCTC HTML
          const captchaSelectors = [
            'img.captcha-img',                    // Primary: exact class from HTML
            'img[alt="Captcha Image here"]',     // Exact alt text
            'app-captcha img',                    // Angular component
            'div.captcha_div img',                // Container class
            'img[src^="data:image/jpg;base64"]', // Base64 image
            'img[id*="captcha"]',
            'img[class*="captcha"]'
          ];
          
          let captchaImg = null;
          for (const selector of captchaSelectors) {
            try {
              const img = await this.page.$(selector);
              if (img && await img.isVisible()) {
                captchaImg = img;
                console.log(`   ✓ Found captcha image (${selector})`);
                break;
              }
            } catch (e) {
              // Try next selector
            }
          }
          
          if (!captchaImg) {
            // Take screenshot to see the form
            await this.page.screenshot({ path: 'debug-no-captcha.png', fullPage: true });
            throw new Error('Could not find captcha image');
          }
          
          // Wait a bit for captcha to fully load
          await this.page.waitForTimeout(1000);
          
          // Capture captcha image as base64
          const captchaBuffer = await captchaImg.screenshot();
          const captchaBase64 = captchaBuffer.toString('base64');
          
          // Solve captcha using AI
          const captchaSolution = await this.captchaSolver.solveCaptcha(captchaBase64);
          
          // Enter captcha solution
          console.log('   Entering captcha solution...');
          const captchaInputSelectors = [
            'input#captcha',                      // Primary: exact ID from HTML
            'input[formcontrolname="captcha"]',  // Angular form control
            'input[placeholder="Enter Captcha"]', // Exact placeholder
            'input[name="captcha"]',             // Name attribute
            'input.payment_tex',                  // Class from HTML
            'input[id*="captcha"]'               // Partial ID match
          ];
          
          let captchaEntered = false;
          for (const selector of captchaInputSelectors) {
            try {
              const field = await this.page.$(selector);
              if (field && await field.isVisible()) {
                await field.fill('');
                await field.type(captchaSolution, { delay: 100 });
                console.log(`   ✓ Captcha solution entered (${selector})`);
                captchaEntered = true;
                break;
              }
            } catch (e) {
              // Try next selector
            }
          }
          
          if (!captchaEntered) {
            throw new Error('Could not find captcha input field');
          }
          
          await this.page.waitForTimeout(500);
          
        } catch (error) {
          console.error('   ❌ AI captcha solving failed:', error);
          console.log('   ⚠️  Falling back to manual captcha solving...');
          console.log('   Please solve the captcha manually (waiting 60 seconds)...');
          await this.page.waitForTimeout(60000);
        }
      } else {
        // No AI solver available - manual captcha
        const isHeadless = process.env.HEADLESS !== 'false';
        if (isHeadless) {
          console.log('   ⚠️  Running in headless mode without AI solver');
          console.log('   Please configure GEMINI_API_KEY in .env for automatic captcha solving');
          console.log('   Or use: npm run start:display to see the browser');
          console.log('   Waiting 60 seconds for manual intervention...');
          await this.page.waitForTimeout(60000);
        } else {
          console.log('   ⚠️  Please solve the captcha manually...');
          await this.page.waitForTimeout(30000);
        }
      }
      
      // Click SIGN IN button
      console.log('   Clicking SIGN IN...');
      const signInSelectors = [
        'button.search_btn.train_Search:has-text("SIGN IN")', // Primary: exact from HTML
        'button:has-text("SIGN IN")',                        // Text match
        'button.search_btn[type="submit"]',                  // Button with class and type
        'button.train_Search_custom_hover',                  // Hover class from HTML
        'button[type="submit"]',                             // Generic submit
        'form button.search_btn'                             // Form button
      ];
      
      let signInClicked = false;
      for (const selector of signInSelectors) {
        try {
          const button = await this.page.$(selector);
          if (button && await button.isVisible()) {
            await button.click();
            console.log(`   ✓ SIGN IN button clicked (${selector})`);
            signInClicked = true;
            break;
          }
        } catch (e) {
          // Try next selector
        }
      }
      
      if (!signInClicked) {
        console.log('   ⚠️  Could not find SIGN IN button, pressing Enter instead');
        await this.page.keyboard.press('Enter');
      }
      
      // Wait for login to complete
      await this.page.waitForTimeout(5000);
      
      // Check if login was successful
      const currentUrl = this.page.url();
      if (currentUrl.includes('dashboard') || currentUrl.includes('home') || currentUrl.includes('train-list')) {
        console.log('✅ Login successful');
      } else {
        // Check for error messages
        const errorMessages = await this.page.$$('text=/Invalid|Error|Wrong/i');
        if (errorMessages.length > 0) {
          console.log('⚠️  Login failed - check credentials or captcha');
          await this.page.screenshot({ path: 'debug-login-failed.png', fullPage: true });
        } else {
          console.log('⚠️  Login status unclear - proceeding...');
        }
      }
      
    } catch (error) {
      console.error('❌ Login failed:', error);
      // Take screenshot for debugging
      await this.page.screenshot({ path: 'debug-login-error.png', fullPage: true });
      throw error;
    }
  }

  async searchTrains(config: BookingConfig) {
    if (!this.page) throw new Error('Browser not initialized');
    
    console.log('🔍 Searching for trains...');
    
    try {
      // Fill journey details
      await this.page.fill('input[placeholder="From*"]', config.from);
      await this.page.waitForTimeout(1000);
      await this.page.keyboard.press('ArrowDown');
      await this.page.keyboard.press('Enter');
      
      await this.page.fill('input[placeholder="To*"]', config.to);
      await this.page.waitForTimeout(1000);
      await this.page.keyboard.press('ArrowDown');
      await this.page.keyboard.press('Enter');
      
      // Select journey date
      await this.page.fill('input[placeholder="Journey Date(dd-mm-yyyy)*"]', config.journeyDate);
      
      // Select class
      await this.page.click('span:has-text("All Classes")');
      await this.page.waitForTimeout(500);
      await this.page.click(`label:has-text("${config.journeyClass}")`);
      
      // Select quota
      await this.page.click('span:has-text("GENERAL")');
      await this.page.waitForTimeout(500);
      await this.page.click(`label:has-text("${config.quota}")`);
      
      // Click search
      await this.page.click('button:has-text("Search")');
      await this.page.waitForTimeout(5000);
      
      console.log('✅ Train search completed');
    } catch (error) {
      console.error('❌ Train search failed:', error);
      throw error;
    }
  }

  async selectTrain(config: BookingConfig) {
    if (!this.page) throw new Error('Browser not initialized');
    
    console.log('🚂 Selecting train...');
    
    try {
      // If specific train number provided, search for it
      if (config.trainNumber) {
        const trainSelector = `div:has-text("${config.trainNumber}")`;
        await this.page.waitForSelector(trainSelector);
        
        // Click on book now for the specific train
        await this.page.click(`${trainSelector} >> xpath=ancestor::div[contains(@class, 'train')]//button:has-text("Book")`);
      } else {
        // Book the first available train
        await this.page.click('button:has-text("Book") >> nth=0');
      }
      
      await this.page.waitForTimeout(3000);
      console.log('✅ Train selected');
    } catch (error) {
      console.error('❌ Train selection failed:', error);
      throw error;
    }
  }

  async fillPassengerDetails(config: BookingConfig) {
    if (!this.page) throw new Error('Browser not initialized');
    
    console.log('👥 Filling passenger details...');
    
    try {
      for (let i = 0; i < config.passengers.length; i++) {
        const passenger = config.passengers[i];
        const index = i + 1;
        
        console.log(`   Adding passenger ${index}: ${passenger.name}`);
        
        // Fill passenger name
        await this.page.fill(`input[placeholder="Passenger Name ${index}"]`, passenger.name);
        
        // Select age
        await this.page.fill(`input[placeholder="Age ${index}"]`, passenger.age.toString());
        
        // Select gender
        await this.page.click(`select[name="passengerGender${index}"]`);
        await this.page.selectOption(`select[name="passengerGender${index}"]`, passenger.gender);
        
        // Select berth preference if provided
        if (passenger.berthPreference) {
          await this.page.click(`select[name="berthChoice${index}"]`);
          await this.page.selectOption(`select[name="berthChoice${index}"]`, passenger.berthPreference);
        }
        
        // Fill ID card details if provided
        if (passenger.idCardType && passenger.idCardNumber) {
          await this.page.selectOption(`select[name="idType${index}"]`, passenger.idCardType);
          await this.page.fill(`input[name="idNumber${index}"]`, passenger.idCardNumber);
        }
        
        await this.page.waitForTimeout(500);
      }
      
      console.log('✅ Passenger details filled');
    } catch (error) {
      console.error('❌ Failed to fill passenger details:', error);
      throw error;
    }
  }

  async proceedToPayment(config: BookingConfig) {
    if (!this.page) throw new Error('Browser not initialized');
    
    console.log('💳 Proceeding to payment...');
    
    try {
      // Click continue
      await this.page.click('button:has-text("Continue")');
      await this.page.waitForTimeout(3000);
      
      // Review details and confirm
      await this.page.click('button:has-text("Continue")');
      await this.page.waitForTimeout(2000);
      
      // Select payment mode
      console.log(`   Payment mode: ${config.paymentMode}`);
      await this.page.click(`label:has-text("${config.paymentMode}")`);
      await this.page.waitForTimeout(1000);
      
      console.log('⚠️  Ready for payment - Please complete payment manually');
      console.log('   The automation will pause here for manual payment completion');
      
      // Wait for manual payment completion
      await this.page.waitForTimeout(120000); // Wait 2 minutes
      
      console.log('✅ Payment section reached');
    } catch (error) {
      console.error('❌ Payment process failed:', error);
      throw error;
    }
  }

  async completeBooking(config: BookingConfig, credentials: Credentials) {
    console.log('\n═══════════════════════════════════════');
    console.log('🎫 Starting IRCTC Ticket Booking');
    console.log('═══════════════════════════════════════\n');
    
    try {
      await this.initialize();
      await this.login(credentials);
      await this.searchTrains(config);
      await this.selectTrain(config);
      await this.fillPassengerDetails(config);
      await this.proceedToPayment(config);
      
      console.log('\n═══════════════════════════════════════');
      console.log('✅ Booking process completed!');
      console.log('═══════════════════════════════════════\n');
      
      // Keep browser open for payment completion
      console.log('Browser will remain open for payment completion...');
      await this.page?.waitForTimeout(300000); // Wait 5 minutes
      
    } catch (error) {
      console.error('\n❌ Booking failed:', error);
      throw error;
    } finally {
      await this.close();
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('🔒 Browser closed');
    }
  }
}
