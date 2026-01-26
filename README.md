# 🎫 Sure-Tkt: IRCTC Ticket Booking Automation

Automated ticket booking system for IRCTC with Tatkal support, built using Playwright and TypeScript.

## ⚠️ Important: Akamai WAF Detection

**IRCTC uses Akamai Web Application Firewall which blocks automated browsers from cloud environments.**

**✅ Works:** Local machine with visible browser  
**❌ Blocked:** GitHub Codespaces, cloud servers, pure headless mode

**Recommended Setup:**
1. Clone to your **local machine** (not Codespaces)
2. Set `HEADLESS=false` in `.env`
3. Use **semi-automated mode** (manual login + auto booking)

**See [AKAMAI-SOLUTION.md](AKAMAI-SOLUTION.md) for detailed solutions and workarounds.**

## ✨ Features

- 🚀 **Automated Booking**: Complete end-to-end ticket booking automation
- 🤖 **AI Captcha Solving**: Automatic captcha recognition using Google Gemini AI (free!)
- ⏰ **Tatkal Support**: Precise timing for AC (10:00 AM) and Non-AC (11:00 AM) Tatkal bookings
- 🔐 **Secure Credentials**: Support for environment variables or interactive input
- 📅 **Scheduled Booking**: Schedule bookings for specific times using cron
- 🎯 **Precise Execution**: Pre-login and wait for exact booking time (best for Tatkal)
- 👥 **Multiple Passengers**: Add multiple passengers with individual preferences
- 💳 **Payment Integration**: Supports UPI, Debit Card, Credit Card, and Net Banking
- 🎨 **User-Friendly**: Interactive CLI with clear progress indicators
- 🔄 **Smart Fallback**: Falls back to manual captcha if AI fails
- 🛡️ **Stealth Mode**: Advanced bot detection evasion using playwright-extra

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- IRCTC account credentials
- **Local machine with display** (for bypassing Akamai WAF)
- Google Gemini API key (free at ai.google.dev)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Playwright Browsers

```bash
npm run install-browsers
```

### 3. Install System Dependencies (Linux/Ubuntu)

If running in a dev container or minimal Linux environment, install system dependencies:

```bash
sudo apt-get update && sudo apt-get install -y \
    libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 \
    libdrm2 libdbus-1-3 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2t64 libpango-1.0-0 libcairo2 \
    libatspi2.0-0t64 libxshmfence1 libnss3 libnspr4
```

Or verify your setup:

```bash
./verify-setup.sh
```

### 4. Test Browser Setup (Optional)

Verify that Playwright can launch the browser successfully:

```bash
npm run test-browser
```

This runs a simple test without connecting to IRCTC.

### 5. Configure Your Booking

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` with your credentials **and Gemini API key**:

```env
IRCTC_USERNAME=your_actual_username
IRCTC_PASSWORD=your_actual_password

# Get FREE API key from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key

# Optional: Enable scheduled booking
ENABLE_SCHEDULED_BOOKING=false

# Tatkal booking times
TATKAL_AC_TIME=10:00
TATKAL_NON_AC_TIME=11:00
```

**🤖 AI Captcha Solving**: Get your free Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey) for automatic captcha solving. See [AI-CAPTCHA.md](AI-CAPTCHA.md) for details.

### 6. Configure Booking Details

Edit `src/config.ts` with your journey and passenger details:

```typescript
export const bookingConfig: BookingConfig = {
  from: 'NDLS',              // Station code
  to: 'Mumbai Central',      // Station name
  journeyDate: '15-02-2026', // DD-MM-YYYY
  journeyClass: '3A',        // 3AC, 2AC, 1AC, SL, etc.
  quota: 'TATKAL',           // TATKAL or GENERAL
  
  passengers: [
    {
      name: 'John Doe',
      age: 30,
      gender: 'Male',
      berthPreference: 'Lower',
      nationality: 'Indian',
      idCardType: 'Aadhar',
      idCardNumber: '123456789012'
    }
  ],
  
  paymentMode: 'UPI',
  trainNumber: '12951',      // Optional
  
  autoBook: true,
  isTatkal: true,
  isAC: true                 // true = 10 AM, false = 11 AM
};
```

### 7. Important: Headless Mode & Captcha

**⚠️ Dev Container Notice**: Since dev containers don't have a display server, the browser runs in **headless mode** by default.

**✅ AI Captcha Solving**: The app now automatically solves captchas using Google Gemini AI!  
Just add your `GEMINI_API_KEY` to `.env` (free from [Google AI Studio](https://makersuite.google.com/app/apikey))

**Without AI**:
- **For Testing**: Run the automation to verify the flow (it will pause at captcha)
- **For Production**: 
  - Run on a local machine with display (set `HEADLESS=false` in `.env`)
  - Use `xvfb-run npm start` with xvfb installed

See [AI-CAPTCHA.md](AI-CAPTCHA.md) for complete captcha solving guide.

### 8. Run the Application

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

## 📖 Usage Modes

### Mode 1: Immediate Booking
Books tickets right away without any delay.

```bash
npm start
# Select option 1
```

### Mode 2: Scheduled Booking (Cron)
Schedules booking using cron expressions. Runs daily at specified Tatkal time.

```bash
npm start
# Select option 2
```

### Mode 3: Precise Time Execution (Recommended for Tatkal)
Pre-logs in 30 seconds before booking time and executes at exact moment.

```bash
npm start
# Select option 3
```

This is the **best option for Tatkal bookings** as it:
- Pre-initializes browser
- Logs in before booking time
- Waits for exact time
- Executes immediately when booking opens

## 🎯 Tatkal Booking Strategy

For best results with Tatkal bookings:

1. **Set up everything in advance**:
   - Configure all passenger details in `config.ts`
   - Verify all information is correct
   - Test with a regular booking first

2. **Run the app 5-10 minutes before Tatkal time**:
   ```bash
   npm start
   # Select option 3 (Precise Time Execution)
   ```

3. **The system will**:
   - Initialize browser at the right time
   - Login to IRCTC
   - Wait for exact booking time (10:00 or 11:00)
   - Execute booking instantly

4. **Be ready for**:
   - Manual captcha solving (typically during login)
   - Payment completion (after ticket selection)

## 🔧 Build Commands

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run compiled version
npm start

# Development mode
npm run dev

# Install browsers
npm run install-browsers

# Test browser setup
npm run test-browser

# Verify complete setup
npm run verify
```

## ⚙️ Configuration Options

### Journey Classes
- `SL` - Sleeper Class
- `3A` - Third AC
- `2A` - Second AC
- `1A` - First AC
- `3E` - AC 3 Economy
- `CC` - AC Chair Car
- `2S` - Second Sitting

### Quota Types
- `TATKAL` - Tatkal Quota
- `GENERAL` - General Quota
- `LADIES` - Ladies Quota
- `SENIOR_CITIZEN` - Senior Citizen Quota
- `LOWER_BERTH` - Lower Berth Quota

### Payment Modes
- `UPI`
- `Debit Card`
- `Credit Card`
- `Net Banking`

## 🛡️ Security Notes

- Never commit your `.env` file with real credentials
- Use environment variables in production
- The `.gitignore` already excludes `.env` files
- Credentials are only stored in memory during execution

## ⚠️ Important Disclaimer

This tool is for educational purposes and personal use only. Please ensure you:
- Use it responsibly and ethically
- Don't abuse IRCTC systems
- Follow all IRCTC terms and conditions
- Manually verify all booking details before payment

## 🐛 Troubleshooting

**See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for comprehensive solutions to common issues.**

### Missing X server or $DISPLAY
The browser now runs in **headless mode** by default to work in dev containers.

```bash
# Just run normally (headless mode)
npm start

# Or use virtual display if needed
npm run start:display
```

See [HEADLESS-MODE.md](HEADLESS-MODE.md) for captcha solutions.

### Missing system libraries error
If you get `error while loading shared libraries: libatk-1.0.so.0`:

```bash
# Run the verification script
./verify-setup.sh

# Or manually install dependencies
sudo apt-get update && sudo apt-get install -y \
    libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 \
    libdrm2 libdbus-1-3 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2t64 libpango-1.0-0 libcairo2 \
    libatspi2.0-0t64 libxshmfence1 libnss3 libnspr4
```

### Browser doesn't launch
```bash
npm run install-browsers
```

### Captcha issues
- The system pauses for 30 seconds during login for manual captcha solving
- Keep the browser window visible and solve the captcha when it appears

### Timing issues for Tatkal
- Use "Precise Time Execution" mode (option 3)
- Run the app 5-10 minutes before booking time
- Ensure your system clock is accurate

### Element not found errors
- IRCTC UI may change; selectors might need updates
- Check [src/booking.ts](src/booking.ts) for element selectors
- Report issues on GitHub

## 📝 Project Structure

```
sure-tkt/
├── src/
│   ├── index.ts          # Main entry point with CLI
│   ├── booking.ts        # Core booking automation logic  (with stealth)
│   ├── captchaSolver.ts  # AI-powered captcha solving (Gemini)
│   ├── scheduler.ts      # Scheduling and timing logic
│   ├── config.ts         # Booking configuration
│   └── types.ts          # TypeScript interfaces
├── .env.example          # Environment variables template
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
└── README.md             # This file
```

## 📚 Documentation

Comprehensive guides for different use cases:

- **[SEMI-AUTOMATED-GUIDE.md](SEMI-AUTOMATED-GUIDE.md)** - Step-by-step guide for local machine usage (Recommended!)
- **[AKAMAI-SOLUTION.md](AKAMAI-SOLUTION.md)** - Understanding and bypassing Akamai WAF
- **[AI-CAPTCHA.md](AI-CAPTCHA.md)** - AI captcha solving implementation and setup
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Common issues and solutions
- **[BOT-DETECTION-ISSUE.md](BOT-DETECTION-ISSUE.md)** - Bot detection details and workarounds
- **[PROJECT-SUMMARY.md](PROJECT-SUMMARY.md)** - Complete project overview and status

**Start here:** [SEMI-AUTOMATED-GUIDE.md](SEMI-AUTOMATED-GUIDE.md) for quickest path to success!

## 🎯 Success Tips

### For Tatkal Bookings:
1. **Test your config** with Mode 1 before Tatkal time
2. **Use Mode 3** (Precise Execution) for exact 10:00 AM timing
3. **Pre-login at 9:59:30** when browser opens
4. **Press Enter at 9:59:55** to start automation
5. **Keep payment ready** - complete within 30 seconds

### For Regular Bookings:
1. Use Mode 1 (Immediate) for testing
2. Use Mode 2 (Scheduled) for advance bookings
3. **Semi-automated mode** works great on local machine

### For Best Results:
- ✅ Run on **local machine** (not Codespaces)
- ✅ Set `HEADLESS=false` in `.env`
- ✅ Use **residential internet** (not VPN/proxy)
- ✅ Have **Gemini API key** configured
- ✅ **Stable internet** connection during booking

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for personal use.

## 🙏 Acknowledgments

- Built with [Playwright](https://playwright.dev/) + [playwright-extra](https://github.com/berstend/puppeteer-extra/tree/master/packages/playwright-extra)
- AI captcha solving powered by [Google Gemini](https://ai.google.dev/)
- Scheduling powered by [node-cron](https://github.com/node-cron/node-cron)
- Stealth mode using [puppeteer-extra-plugin-stealth](https://github.com/berstend/puppeteer-extra/tree/master/packages/puppeteer-extra-plugin-stealth)

---

**Happy Booking! 🚂✨**

**Need help?** Read [SEMI-AUTOMATED-GUIDE.md](SEMI-AUTOMATED-GUIDE.md) for detailed usage instructions!

---

<details>
<summary>🔧 Advanced: Manual System Library Installation</summary>

If automatic installation fails:

```bash
npx playwright install-deps chromium

# Or manually:
sudo apt-get install -y \
    libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 \
    libdrm2 libdbus-1-3 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2t64 libpango-1.0-0 libcairo2 \
    libatspi2.0-0t64 libxshmfence1 libnss3 libnspr4
```
</details>