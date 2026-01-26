#!/usr/bin/env node

/**
 * Quick test to verify browser launches correctly
 * This doesn't connect to IRCTC, just verifies Playwright setup
 */

const { chromium } = require('@playwright/test');

async function testBrowserLaunch() {
  console.log('🧪 Testing browser launch...\n');
  
  let browser;
  try {
    console.log('1. Launching Chromium...');
    browser = await chromium.launch({
      headless: true,
      timeout: 30000
    });
    console.log('   ✓ Browser launched successfully\n');
    
    console.log('2. Creating page...');
    const context = await browser.newContext();
    const page = await context.newPage();
    console.log('   ✓ Page created successfully\n');
    
    console.log('3. Navigating to test page...');
    await page.goto('https://example.com', { timeout: 10000 });
    console.log('   ✓ Navigation successful\n');
    
    const title = await page.title();
    console.log(`4. Page title: "${title}"\n`);
    
    console.log('═══════════════════════════════════════');
    console.log('✅ Browser test passed!');
    console.log('═══════════════════════════════════════');
    console.log('\nYour setup is working correctly.');
    console.log('You can now run: npm start\n');
    
  } catch (error) {
    console.error('\n❌ Browser test failed:', error.message);
    console.error('\nPlease check:');
    console.error('1. System dependencies are installed');
    console.error('2. Playwright browsers are installed (npm run install-browsers)');
    console.error('3. Run ./verify-setup.sh for detailed checks\n');
    process.exit(1);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

testBrowserLaunch();
