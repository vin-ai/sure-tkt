#!/bin/bash

echo "======================================"
echo "🔍 Verifying IRCTC Automation Setup"
echo "======================================"
echo ""

# Check Node.js
echo "✓ Checking Node.js..."
node --version

# Check npm
echo "✓ Checking npm..."
npm --version

# Check if dependencies are installed
echo "✓ Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "  ✓ node_modules exist"
else
    echo "  ✗ node_modules missing - run 'npm install'"
    exit 1
fi

# Check if Playwright browser is installed
echo "✓ Checking Playwright browser..."
if [ -d "$HOME/.cache/ms-playwright/chromium-1208" ]; then
    echo "  ✓ Chromium browser installed"
else
    echo "  ✗ Chromium browser missing - run 'npm run install-browsers'"
    exit 1
fi

# Check system libraries
echo "✓ Checking system libraries..."
if ldconfig -p | grep -q "libatk-1.0.so.0"; then
    echo "  ✓ System libraries installed"
else
    echo "  ✗ System libraries missing"
    exit 1
fi

# Check .env file
echo "✓ Checking .env file..."
if [ -f ".env" ]; then
    echo "  ✓ .env file exists"
    if grep -q "your_username" .env; then
        echo "  ⚠  Warning: Update .env with your actual credentials"
    else
        echo "  ✓ Credentials appear to be configured"
    fi
else
    echo "  ⚠  Warning: .env file not found - copy from .env.example"
fi

# Check if built
echo "✓ Checking build..."
if [ -d "dist" ]; then
    echo "  ✓ Project is built"
else
    echo "  ✗ Project not built - run 'npm run build'"
    exit 1
fi

echo ""
echo "======================================"
echo "✅ Setup verification complete!"
echo "======================================"
echo ""
echo "You can now run: npm start"
echo ""
