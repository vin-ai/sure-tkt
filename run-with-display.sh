#!/bin/bash

# Install xvfb if not already installed
if ! command -v xvfb-run &> /dev/null; then
    echo "📦 Installing Xvfb (X Virtual Framebuffer)..."
    sudo apt-get update
    sudo apt-get install -y xvfb
    echo "✅ Xvfb installed"
else
    echo "✅ Xvfb already installed"
fi

echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║  Running IRCTC Automation with Virtual Display (Xvfb)    ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""
echo "This allows the browser to run in 'headed' mode (with window)"
echo "even though we don't have a physical display."
echo ""

# Set HEADLESS=false and run with xvfb
export HEADLESS=false
xvfb-run --auto-servernum --server-args="-screen 0 1920x1080x24" npm start
