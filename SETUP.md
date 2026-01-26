# 🚀 Complete Setup Guide

Follow these steps in order to set up the IRCTC booking automation.

## Step 1: Clone and Install

```bash
# If not already done
cd /workspaces/sure-tkt

# Install Node.js dependencies
npm install
```

## Step 2: Install Playwright Browsers

```bash
npm run install-browsers
```

This downloads Chromium browser for automation.

## Step 3: Install System Dependencies (Linux/Ubuntu Only)

If you're on Linux (especially in dev containers), install system libraries:

```bash
sudo apt-get update && sudo apt-get install -y \
    libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 \
    libdrm2 libdbus-1-3 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2t64 libpango-1.0-0 libcairo2 \
    libatspi2.0-0t64 libxshmfence1 libnss3 libnspr4
```

## Step 4: Build the Project

```bash
npm run build
```

## Step 5: Test Browser Setup

Verify everything is working:

```bash
npm run test-browser
```

You should see:
```
✅ Browser test passed!
Your setup is working correctly.
```

## Step 6: Configure Credentials

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your IRCTC credentials:

```env
IRCTC_USERNAME=your_actual_username
IRCTC_PASSWORD=your_actual_password
```

## Step 7: Configure Booking Details

Edit `src/config.ts` with your journey details:

```typescript
export const bookingConfig: BookingConfig = {
  from: 'NDLS',              // Station code
  to: 'Mumbai Central',      // Station name
  journeyDate: '15-02-2026', // DD-MM-YYYY format
  journeyClass: '3A',        // 3AC
  quota: 'TATKAL',
  
  passengers: [
    {
      name: 'Your Name',
      age: 30,
      gender: 'Male',
      berthPreference: 'Lower',
      nationality: 'Indian',
      idCardType: 'Aadhar',
      idCardNumber: '123456789012'
    }
  ],
  
  paymentMode: 'UPI',
  trainNumber: '12951',  // Optional
  
  isTatkal: true,
  isAC: true  // true = 10 AM, false = 11 AM
};
```

## Step 8: Run the Application

```bash
npm start
```

Select your booking option:
1. **Immediate booking** - Books right away
2. **Scheduled booking** - Runs daily at Tatkal time
3. **Precise time execution** - Best for Tatkal (pre-logs in)

## Verification Checklist

Run this to check everything:

```bash
./verify-setup.sh
```

Should show all green checkmarks:
- ✓ Node.js installed
- ✓ npm installed
- ✓ node_modules exist
- ✓ Chromium browser installed
- ✓ System libraries installed
- ✓ .env file exists
- ✓ Project is built

## Common Issues

### Issue: "libatk-1.0.so.0: cannot open shared object file"
**Solution**: Install system dependencies (Step 3)

### Issue: "Browser closed unexpectedly"
**Solution**: 
1. Run `npm run test-browser` to diagnose
2. Check system dependencies are installed
3. Verify Playwright browsers: `npm run install-browsers`

### Issue: ".env file not found"
**Solution**: Copy from example: `cp .env.example .env`

## Next Steps

Once everything is set up:

1. **Test with a regular booking first** before trying Tatkal
2. **Verify all passenger details** are correct
3. **Be ready to solve captcha** during login
4. **Have payment method ready** (UPI/Card)

## For Tatkal Bookings

Start the app **5-10 minutes before** booking time:

```bash
npm start
# Select option 3: Precise Time Execution
```

The system will:
1. Wait until 30 seconds before Tatkal time
2. Launch browser and login
3. Execute booking at exact time (10:00 or 11:00)

Good luck! 🎫✨
