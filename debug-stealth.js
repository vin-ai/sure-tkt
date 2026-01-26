const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();

// Apply stealth plugin
chromium.use(stealth);

async function debugIRCTC() {
  console.log('🔍 Starting IRCTC debug with STEALTH mode...\n');
  
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1920,1080'
    ]
  });
  
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    colorScheme: 'light'
  });
  
  // Extra anti-detection
  await context.addInitScript(() => {
    window.chrome = {
      runtime: {},
      loadTimes: function() {},
      csi: function() {},
      app: {}
    };
    
    Object.defineProperty(navigator, 'plugins', {
      get: () => [
        { name: 'Chrome PDF Plugin' },
        { name: 'Chrome PDF Viewer' },
        { name: 'Native Client' }
      ]
    });
  });
  
  const page = await context.newPage();
  
  try {
    console.log('📡 Navigating to IRCTC...');
    await page.goto('https://www.irctc.co.in/nget/train-search', { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    console.log('✅ Page loaded, waiting for Angular to render...');
    
    // Wait longer for Angular app
    await page.waitForTimeout(15000);
    
    // Check if page has content
    const title = await page.title();
    const url = page.url();
    
    console.log(`\n📄 PAGE INFO:`);
    console.log(`   Title: ${title}`);
    console.log(`   URL: ${url}`);
    
    // Count elements
    const linkCount = await page.evaluate(() => document.querySelectorAll('a').length);
    const buttonCount = await page.evaluate(() => document.querySelectorAll('button').length);
    const inputCount = await page.evaluate(() => document.querySelectorAll('input').length);
    const divCount = await page.evaluate(() => document.querySelectorAll('div').length);
    
    console.log(`\n📊 ELEMENT COUNTS:`);
    console.log(`   Links: ${linkCount}`);
    console.log(`   Buttons: ${buttonCount}`);
    console.log(`   Inputs: ${inputCount}`);
    console.log(`   Divs: ${divCount}`);
    
    // Look for login elements
    const loginLinks = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a'));
      return links.filter(a => 
        a.textContent?.toLowerCase().includes('login') ||
        a.classList.toString().toLowerCase().includes('login')
      ).map(a => ({
        text: a.textContent?.trim(),
        href: a.href,
        classes: a.className
      }));
    });
    
    const loginButtons = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.filter(btn => 
        btn.textContent?.toLowerCase().includes('login') ||
        btn.classList.toString().toLowerCase().includes('login') ||
        btn.id?.toLowerCase().includes('login')
      ).map(btn => ({
        text: btn.textContent?.trim(),
        id: btn.id,
        classes: btn.className
      }));
    });
    
    console.log(`\n🔐 LOGIN ELEMENTS:`);
    console.log(`   Login Links Found: ${loginLinks.length > 0 ? '✅' : '⚠️ No login links found'}`);
    if (loginLinks.length > 0) {
      console.log(`   Links:`, loginLinks);
    }
    
    console.log(`   Login Buttons Found: ${loginButtons.length > 0 ? '✅' : '⚠️ No login buttons found'}`);
    if (loginButtons.length > 0) {
      console.log(`   Buttons:`, loginButtons);
    }
    
    // Check for app root
    const appRoot = await page.evaluate(() => {
      const roots = ['app-root', 'ng-app', '[ng-version]'];
      for (const selector of roots) {
        const el = document.querySelector(selector);
        if (el) return { selector, found: true, innerHTML: el.innerHTML.substring(0, 200) };
      }
      return { found: false };
    });
    
    console.log(`\n🎯 ANGULAR APP:`);
    console.log(`   App Root: ${appRoot.found ? '✅ Found' : '⚠️ Not found'}`);
    if (appRoot.found) {
      console.log(`   Selector: ${appRoot.selector}`);
    }
    
    // Get visible text
    const bodyText = await page.evaluate(() => document.body?.innerText?.substring(0, 500) || '');
    console.log(`\n📝 BODY TEXT (first 500 chars):`);
    console.log(bodyText || '   (empty)');
    
    // Take screenshot
    console.log(`\n📸 Taking screenshot...`);
    await page.screenshot({ 
      path: 'debug-stealth-page.png',
      fullPage: true 
    });
    console.log(`   Saved: debug-stealth-page.png`);
    
    // Final verdict
    const hasElements = linkCount > 0 || buttonCount > 0 || inputCount > 0;
    console.log(`\n🎯 VERDICT: ${hasElements ? '✅ Page has content!' : '❌ Page is empty/blocked'}`);
    
    if (!hasElements) {
      console.log('\n💡 SUGGESTIONS:');
      console.log('   1. IRCTC may still be detecting automation');
      console.log('   2. Try running with HEADLESS=false on a real machine');
      console.log('   3. Check if IRCTC requires solving a CAPTCHA before content loads');
      console.log('   4. Consider using a real browser profile');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await browser.close();
    console.log('\n✅ Done!');
  }
}

debugIRCTC();
