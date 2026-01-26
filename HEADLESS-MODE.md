# 🤖 Running in Headless Mode (No Display)

Since this is a dev container without a display server, the browser runs in **headless mode** (no visible window).

## The Captcha Challenge

IRCTC requires solving a captcha during login. In headless mode, you have a few options:

### Option 1: Use a Machine with Display (Recommended for Testing)
Run this on a local machine with a display:
```bash
# In .env file
HEADLESS=false
```

### Option 2: Use Xvfb (Virtual Display)
Install and use xvfb in the dev container:
```bash
# Install xvfb
sudo apt-get install -y xvfb

# Run with virtual display
HEADLESS=false xvfb-run npm start
```

### Option 3: Forward Display from Dev Container
Set up X11 forwarding (complex, not recommended for GitHub Codespaces).

### Option 4: Integrate Captcha Solving Service (Production)
For automated production use, integrate a captcha solving service:
- 2Captcha
- Anti-Captcha
- DeathByCaptcha

Example integration point in `src/booking.ts`:
```typescript
// Replace the manual captcha wait with API call
const captchaSolution = await solveCaptcha(captchaImage);
await this.page.fill('input[name="captcha"]', captchaSolution);
```

## Current Setup (Headless Mode)

The app will:
1. Launch browser in headless mode ✓
2. Navigate to IRCTC ✓
3. Enter credentials ✓
4. **Wait 60 seconds for you to solve captcha manually** ⏳
   - This requires external captcha solving or browser automation tools
5. Continue with booking

## Recommendation

For now, **use headless mode for testing the automation flow** without actually logging in. 

For actual bookings:
- Run on a local machine with display (HEADLESS=false)
- Or integrate a captcha solving service
- Or use the browser's remote debugging port to solve captcha manually

## Quick Test (Headless)

```bash
# Test that automation works (won't complete login due to captcha)
npm start
# Select option 1
```

The app will run through all steps but pause at captcha.
