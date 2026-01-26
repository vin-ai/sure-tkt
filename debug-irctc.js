#!/usr/bin/env node

/**
 * Debug script to inspect IRCTC homepage and login elements
 */

const { chromium } = require('@playwright/test');

async function debugIRCTC() {
  console.log('🔍 Debugging IRCTC Website Structure\n');
  
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled'
    ]
  });
  
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata'
  });
  
  // Add init script to avoid detection
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => false
    });
  });
  
  const page = await context.newPage();
  
  try {
    console.log('1. Navigating to IRCTC...');
    await page.goto('https://www.irctc.co.in', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    
    console.log('2. Waiting for page to load (15 seconds)...');
    await page.waitForLoadState('load').catch(() => {});
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {
      console.log('   (networkidle timeout - normal for IRCTC)');
    });
    await page.waitForTimeout(15000);
    
    console.log('3. Taking screenshot...');
    console.log('3. Taking screenshot...');
    await page.screenshot({ path: 'debug-homepage.png', fullPage: true });
    console.log('   ✓ Saved: debug-homepage.png\n');
    
    console.log('4. Analyzing page structure...\n');
    
    // Check for login-related elements
    const loginElements = await page.evaluate(() => {
      const results = {
        loginLinks: [],
        loginButtons: [],
        allLinks: [],
        headerElements: []
      };
      
      // Find all links
      document.querySelectorAll('a').forEach((a, i) => {
        const text = a.textContent?.trim() || '';
        const href = a.getAttribute('href') || '';
        const classes = a.className || '';
        const visible = a.offsetParent !== null;
        
        const info = {
          index: i,
          text: text.substring(0, 50),
          href: href.substring(0, 50),
          classes,
          visible
        };
        
        results.allLinks.push(info);
        
        // SIGN IN
        if (text.toUpperCase().includes('LOGIN') || href.includes('login')) {
          results.loginLinks.push(info);
        }
        
        // Check if in header
        if (a.closest('header') || a.closest('.h_head') || a.closest('nav')) {
          results.headerElements.push(info);
        }
      });
      
      // Find all buttons
      document.querySelectorAll('button').forEach((btn, i) => {
        const text = btn.textContent?.trim() || '';
        const classes = btn.className || '';
        const visible = btn.offsetParent !== null;
        
        if (text.toUpperCase().includes('LOGIN')) {
          results.loginButtons.push({
            index: i,
            text: text.substring(0, 50),
            classes,
            visible
          });
        }
      });
      
      return results;
    });
    
    console.log('LOGIN LINKS FOUND:');
    if (loginElements.loginLinks.length === 0) {
      console.log('   ⚠️  No login links found\n');
    } else {
      loginElements.loginLinks.forEach((link, i) => {
        console.log(`   ${i + 1}. "${link.text}"`);
        console.log(`      href: ${link.href}`);
        console.log(`      classes: ${link.classes}`);
        console.log(`      visible: ${link.visible}\n`);
      });
    }
    
    console.log('LOGIN BUTTONS FOUND:');
    if (loginElements.loginButtons.length === 0) {
      console.log('   ⚠️  No login buttons found\n');
    } else {
      loginElements.loginButtons.forEach((btn, i) => {
        console.log(`   ${i + 1}. "${btn.text}"`);
        console.log(`      classes: ${btn.classes}`);
        console.log(`      visible: ${btn.visible}\n`);
      });
    }
    
    console.log('HEADER ELEMENTS:');
    if (loginElements.headerElements.length === 0) {
      console.log('   ⚠️  No header elements found\n');
    } else {
      loginElements.headerElements.slice(0, 10).forEach((elem, i) => {
        console.log(`   ${i + 1}. "${elem.text}"`);
        console.log(`      href: ${elem.href}`);
        console.log(`      visible: ${elem.visible}\n`);
      });
    }
    
    console.log('ALL VISIBLE LINKS (first 20):');
    const visibleLinks = loginElements.allLinks.filter(l => l.visible).slice(0, 20);
    visibleLinks.forEach((link, i) => {
      console.log(`   ${i + 1}. "${link.text}" -> ${link.href}`);
    });
    
    console.log('\n4. Checking URL...');
    console.log(`   Current URL: ${page.url()}\n`);
    
    console.log('5. Checking for login form...');
    const hasLoginForm = await page.isVisible('input[type="text"], input[type="password"]').catch(() => false);
    console.log(`   Login form visible: ${hasLoginForm}\n`);
    
    if (!hasLoginForm) {
      console.log('6. Trying to navigate to train search page...');
      await page.goto('https://www.irctc.co.in/nget/train-search', {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'debug-train-search.png', fullPage: true });
      console.log('   ✓ Saved: debug-train-search.png\n');
      
      const hasLoginNow = await page.isVisible('input[type="text"], input[type="password"]').catch(() => false);
      console.log(`   Login form visible on train search: ${hasLoginNow}\n`);
      
      // Check for login links again
      const loginOnThisPage = await page.evaluate(() => {
        const links = [];
        document.querySelectorAll('a').forEach(a => {
          const text = a.textContent?.trim() || '';
          if (text.toUpperCase().includes('LOGIN')) {
            links.push({
              text,
              href: a.getAttribute('href'),
              visible: a.offsetParent !== null
            });
          }
        });
        return links;
      });
      
      console.log('   Login links on train search page:');
      loginOnThisPage.forEach(l => {
        console.log(`   - "${l.text}" (visible: ${l.visible})`);
      });
    }
    
    console.log('\n═══════════════════════════════════════');
    console.log('✅ Debug complete!');
    console.log('═══════════════════════════════════════');
    console.log('Check screenshots:');
    console.log('  - debug-homepage.png');
    console.log('  - debug-train-search.png (if created)');
    console.log('');
    
  } catch (error) {
    console.error('\n❌ Error:', error);
  } finally {
    await browser.close();
  }
}

debugIRCTC();
