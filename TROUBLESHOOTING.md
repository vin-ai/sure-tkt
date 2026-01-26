# 🔧 Complete Troubleshooting Guide

## Error: "Missing X server or $DISPLAY"

### Problem
```
ERROR:ui/ozone/platform/x11/ozone_platform_x11.cc:256] Missing X server or $DISPLAY
```

### Root Cause
The browser is trying to open a visible window, but the dev container has no display server.

### Solution 1: Use Headless Mode (Default) ✅

The app now runs in headless mode by default. Just run:
```bash
npm run build
npm start
```

**Note**: Captcha solving is limited in headless mode. See below for solutions.

### Solution 2: Use Xvfb (Virtual Display)

Install and use a virtual display:

```bash
# Install xvfb
npm run install-xvfb

# Run with virtual display
npm run start:display
```

Or manually:
```bash
sudo apt-get install -y xvfb
export HEADLESS=false
xvfb-run npm start
```

### Solution 3: Run on Local Machine

If you need full browser visibility for captcha:
1. Clone the repo to your local machine
2. Set `HEADLESS=false` in `.env`
3. Run `npm start`

---

## Captcha Challenge in Headless Mode

### Problem
IRCTC requires solving captcha during login, which is difficult in headless mode.

### Solutions

#### Option A: Test Mode (Recommended for Dev)
Run in headless mode to test the automation flow:
```bash
npm start
```
The app will pause at captcha - this is expected.

#### Option B: Use Xvfb + Remote Debugging
```bash
# Start with virtual display
npm run start:display
```

Then connect via Chrome DevTools Protocol to solve captcha remotely.

#### Option C: Integrate Captcha Solving Service

For production, integrate a service like:
- [2Captcha](https://2captcha.com/)
- [Anti-Captcha](https://anti-captcha.com/)
- [DeathByCaptcha](https://www.deathbycaptcha.com/)

Example integration in `src/booking.ts`:

```typescript
import { TwoCaptcha } from '@2captcha/captcha-solver';

async login(credentials: Credentials) {
  // ... existing code ...
  
  // Get captcha image
  const captchaImg = await this.page.locator('img[id="captcha"]').screenshot();
  
  // Solve with service
  const solver = new TwoCaptcha(process.env.CAPTCHA_API_KEY);
  const solution = await solver.imageCaptcha(captchaImg);
  
  // Fill solution
  await this.page.fill('input[name="captcha"]', solution);
  await this.page.click('button:has-text("SIGN IN")');
}
```

#### Option D: Forward X11 from Container (Advanced)

Not recommended for GitHub Codespaces, but possible for local Docker:

```bash
# On host
xhost +local:docker

# In docker run command
docker run -e DISPLAY=$DISPLAY -v /tmp/.X11-unix:/tmp/.X11-unix ...
```

---

## Error: Missing System Libraries

### Problem
```
error while loading shared libraries: libatk-1.0.so.0
```

### Solution
Install system dependencies:
```bash
sudo apt-get update && sudo apt-get install -y \
    libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 \
    libdrm2 libdbus-1-3 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2t64 libpango-1.0-0 libcairo2 \
    libatspi2.0-0t64 libxshmfence1 libnss3 libnspr4
```

Or run verification:
```bash
./verify-setup.sh
```

---

## Error: Browser Won't Launch

### Problem
Browser fails to start or crashes immediately.

### Solutions

1. **Verify installation**:
   ```bash
   npm run test-browser
   ```

2. **Reinstall Playwright browsers**:
   ```bash
   rm -rf ~/.cache/ms-playwright
   npm run install-browsers
   ```

3. **Check system dependencies**:
   ```bash
   ./verify-setup.sh
   ```

4. **Try headless mode explicitly**:
   ```bash
   export HEADLESS=true
   npm start
   ```

---

## Error: Cannot Find Module

### Problem
```
Cannot find module 'playwright' or '@playwright/test'
```

### Solution
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Error: IRCTC Login Fails

### Problem
Can't login to IRCTC even after solving captcha.

### Solutions

1. **Verify credentials**: Check `.env` file has correct username/password
2. **Check IRCTC status**: Visit [irctc.co.in](https://www.irctc.co.in) manually
3. **Update selectors**: IRCTC may have changed their UI

Update selectors in `src/booking.ts` if needed:
```typescript
// Check current selectors
await this.page.fill('input[placeholder="User Name"]', credentials.username);
```

---

## Error: Train Not Found

### Problem
The specified train doesn't appear in search results.

### Solutions

1. **Verify train number**: Check it's correct for the date
2. **Check booking date**: Train may not run on that day
3. **Wait longer**: Add more wait time after search
4. **Remove train number**: Let it book any available train

In `src/config.ts`:
```typescript
trainNumber: undefined,  // Book any train instead of specific one
```

---

## Performance Issues

### Problem
Browser is slow or timing out.

### Solutions

1. **Increase timeouts** in `src/booking.ts`:
   ```typescript
   await this.page.waitForTimeout(5000); // Increase this
   ```

2. **Disable slowMo**:
   ```typescript
   slowMo: 0  // Remove artificial delays
   ```

3. **Use faster internet**: Ensure stable connection

---

## General Debugging

### Enable Verbose Logging

Add to your code:
```typescript
console.log('Current URL:', await this.page.url());
console.log('Page title:', await this.page.title());
await this.page.screenshot({ path: 'debug.png' });
```

### Take Screenshots

In `src/booking.ts`, add:
```typescript
await this.page.screenshot({ path: `screenshot-${Date.now()}.png` });
```

### Check Browser Console

```typescript
this.page.on('console', msg => console.log('Browser log:', msg.text()));
```

---

## Still Having Issues?

1. Run full diagnostic:
   ```bash
   npm run verify
   npm run test-browser
   ```

2. Check logs in terminal output

3. Review [HEADLESS-MODE.md](HEADLESS-MODE.md) for display issues

4. Check IRCTC website manually to ensure it's accessible

5. Try with a simpler config first (no Tatkal, single passenger)
