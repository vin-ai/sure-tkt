# ✅ Quick Start Checklist

Use this checklist to get started with Sure-Tkt IRCTC automation.

## Step 1: Environment Setup ☑️

- [ ] Clone repo to **local machine** (not Codespaces)
  ```bash
  git clone <your-repo>
  cd sure-tkt
  ```

- [ ] Install Node.js (v18+)
  ```bash
  node --version  # Should show v18 or higher
  ```

- [ ] Install dependencies
  ```bash
  npm install
  ```

- [ ] Install Playwright browsers
  ```bash
  npm run install-browsers
  ```

## Step 2: API Keys ☑️

- [ ] Get **FREE** Gemini API key
  - Visit: https://makersuite.google.com/app/apikey
  - Click "Create API Key"
  - Copy the key

- [ ] Create `.env` file
  ```bash
  cp .env.example .env
  ```

- [ ] Add your keys to `.env`:
  ```env
  HEADLESS=false
  GEMINI_API_KEY=your_gemini_key_here
  IRCTC_USERNAME=your_irctc_username
  IRCTC_PASSWORD=your_irctc_password
  ```

## Step 3: Configuration ☑️

- [ ] Edit `src/config.ts` with your journey details:
  - [ ] From station code (e.g., 'NDLS')
  - [ ] To station name (e.g., 'Mumbai Central')
  - [ ] Journey date (DD-MM-YYYY)
  - [ ] Class (3A, 2A, 1A, SL)
  - [ ] Quota (TATKAL or GENERAL)

- [ ] Add passenger details:
  - [ ] Name (as per ID)
  - [ ] Age
  - [ ] Gender
  - [ ] Berth preference
  - [ ] ID card details

## Step 4: Test Run ☑️

- [ ] Test browser setup
  ```bash
  npm run test-browser
  ```
  Should show: ✅ Playwright is working

- [ ] Test with immediate mode
  ```bash
  npm start
  # Choose: 1 (Immediate booking)
  ```

- [ ] When browser opens:
  - [ ] Manually login to IRCTC
  - [ ] Solve any initial captcha
  - [ ] Press Enter in terminal

- [ ] Verify automation continues:
  - [ ] Searches for trains
  - [ ] Fills passenger details
  - [ ] Proceeds to payment

## Step 5: Tatkal Preparation ☑️

### Day Before Tatkal:

- [ ] Test your full config with Mode 1
- [ ] Make sure everything works end-to-end
- [ ] Note down any issues and fix them
- [ ] Check train availability for next day

### Tatkal Day (10 AM for AC):

- [ ] **9:55 AM** - Close unnecessary apps
- [ ] **9:57 AM** - Check internet connection
- [ ] **9:58 AM** - Run `npm start`, choose option 3
- [ ] **9:58 AM** - Enter time: `10:00:00`
- [ ] **9:59:30** - Browser opens automatically
- [ ] **9:59:35** - Quickly login to IRCTC
- [ ] **9:59:50** - Wait for automation countdown
- [ ] **9:59:55** - Press Enter in terminal
- [ ] **10:00:00** - Automation runs automatically
- [ ] **10:00:30** - Complete payment when prompted

## Troubleshooting Checklist ☑️

If something doesn't work:

- [ ] Check `HEADLESS=false` in `.env`
- [ ] Verify Gemini API key is correct
- [ ] Make sure you're on local machine (not cloud)
- [ ] Check internet connection
- [ ] Try different browser (set in code)
- [ ] Read [SEMI-AUTOMATED-GUIDE.md](SEMI-AUTOMATED-GUIDE.md)
- [ ] Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

## Common Issues ☑️

### "Access Denied" Error
- [ ] Running from Codespaces/cloud? → Move to local machine
- [ ] Using VPN? → Disable it
- [ ] Check `HEADLESS=false` in `.env`

### Browser Won't Open
- [ ] Check Playwright installation: `npm run test-browser`
- [ ] Reinstall browsers: `npm run install-browsers`

### Login Button Not Found
- [ ] Wait 30 seconds for page to load fully
- [ ] IRCTC might be down - check manually
- [ ] Try different time of day

### Captcha Not Solving
- [ ] Verify Gemini API key in `.env`
- [ ] Check API key is active at https://makersuite.google.com
- [ ] Manual solve is backup option

### Automation Stops After Login
- [ ] Did you press Enter in terminal?
- [ ] Check console for error messages
- [ ] Look at browser - might be waiting for you

## Success Checklist ☑️

Your first successful booking:

- [ ] ✅ Browser opened automatically
- [ ] ✅ You logged in manually (30 seconds)
- [ ] ✅ Pressed Enter to continue
- [ ] ✅ Automation searched trains
- [ ] ✅ Selected train automatically
- [ ] ✅ Filled passenger details
- [ ] ✅ Proceeded to payment
- [ ] ✅ You completed payment
- [ ] ✅ Got booking confirmation! 🎉

**Time saved:** 5-7 minutes per booking!  
**Tatkal advantage:** Perfect 10:00:00 timing!

## Resources ☑️

Must-read documents:

- [ ] [SEMI-AUTOMATED-GUIDE.md](SEMI-AUTOMATED-GUIDE.md) - Detailed usage guide
- [ ] [AKAMAI-SOLUTION.md](AKAMAI-SOLUTION.md) - Why cloud doesn't work
- [ ] [AI-CAPTCHA.md](AI-CAPTCHA.md) - Captcha solving details
- [ ] [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Problem solutions

## Optimization Tips ☑️

After your first successful booking:

- [ ] Note how long each step takes
- [ ] Adjust timing if needed (src/booking.ts)
- [ ] Save common journey configs
- [ ] Setup keyboard shortcuts for payment
- [ ] Practice the Tatkal run 2-3 times

## Advanced Setup (Optional) ☑️

For power users:

- [ ] Setup residential proxy for full automation
- [ ] Configure multiple passenger profiles
- [ ] Add SMS notifications
- [ ] Create keyboard shortcuts
- [ ] Setup on dedicated booking machine

---

## Quick Command Reference

```bash
# Test setup
npm run test-browser

# Build project
npm run build

# Start booking (interactive)
npm start

# Run specific mode
npm start -- --immediate       # Mode 1
npm start -- --scheduled       # Mode 2  
npm start -- --precise 10:00:00  # Mode 3
```

---

**Remember:** The automation is designed to save you time on the tedious parts (form filling, timing) while you handle the parts that need human verification (login, payment). This is the sweet spot between full manual and impossible full automation! 🎯

**Good luck with your bookings!** 🚂✨
