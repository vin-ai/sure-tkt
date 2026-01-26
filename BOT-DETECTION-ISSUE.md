# 🚨 IRCTC Bot Detection Issue

## Problem

IRCTC's website appears to be blocking automated browsers. Even with anti-detection measures:
- Page loads but renders no content (`Page has elements: false`)
- No LOGIN button found
- No links or buttons detected

## Why This Happens

IRCTC likely uses:
1. **Advanced bot detection** (Cloudflare, DataDome, or similar)
2. **JavaScript challenges** that need to be solved
3. **Browser fingerprinting** to detect Playwright/Selenium
4. **CAPTCHA challenges** before page content loads

## Solutions

### Option 1: Use Headed Mode with Virtual Display (Recommended)

Headed browsers are harder to detect:

```bash
# Install xvfb if not installed
sudo apt-get install -y xvfb

# Run with headed mode
./debug-with-display.sh

# Or for booking
npm run start:display
```

### Option 2: Use Undetected ChromeDriver

Switch to `playwright-extra` with stealth plugin:

```bash
npm install playwright-extra puppeteer-extra-plugin-stealth
```

Then modify the code to use it (see example below).

### Option 3: Use API Direct Approach

Instead of browser automation, use IRCTC's mobile API directly:
- Requires reverse engineering the API
- More reliable but complex
- Need to handle authentication tokens

### Option 4: Run on Real Machine

Run the automation on your local machine (not dev container):
1. Clone repo locally
2. Set `HEADLESS=false` 
3. Run `npm start`
4. Should work better with a real display

### Option 5: Use Browser Extension Method

Install the automation as a browser extension:
- Extensions have different fingerprints
- Can run in real Chrome/Firefox
- Less likely to be detected

## Quick Test

Try the headed mode test:

```bash
./debug-with-display.sh
```

If this works (shows elements), then the issue is headless detection.

## Code Example: Undetected Browser

If you want to try the stealth approach:

```typescript
// Install:  npm install playwright-extra puppeteer-extra-plugin-stealth

import { chromium } from 'playwright-extra';
import stealth from 'puppeteer-extra-plugin-stealth';

chromium.use(stealth());

const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox']
});
```

## Temporary Workaround

For now, you can:
1. **Manual hybrid**: Run automation with HEADLESS=false, solve captcha yourself
2. **Scheduled booking only**: Use for Tatkal timing, login manually before
3. **Semi-automation**: Pre-login in browser, let automation continue from there

## Checking Detection

Run this to see what IRCTC sees:

```bash
node debug-irctc.js
# Check: debug-homepage.png
```

If the screenshot shows:
- **Blank/white page** = Bot detection blocking
- **CAPTCHA page** = Need to solve CAPTCHA first
- **Normal page** = Selector issue (different problem)

## Next Steps

1. Try headed mode: `./debug-with-display.sh`
2. Check the screenshot to confirm what's blocking
3. If confirmed bot detection, consider playwright-extra
4. Or run on local machine without dev container

The AI captcha solving will still work once we get past the initial bot detection! 🤖
