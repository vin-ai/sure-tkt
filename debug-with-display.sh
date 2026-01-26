#!/bin/bash

echo "🔍 Testing IRCTC with headed mode (xvfb)"
echo ""

# Make sure xvfb is installed
if ! command -v xvfb-run &> /dev/null; then
    echo "Installing xvfb..."
    sudo apt-get update -qq
    sudo apt-get install -y xvfb
fi

# Run with headed mode
export HEADLESS=false
echo "Running debug with visible browser (via xvfb)..."
xvfb-run --auto-servernum --server-args="-screen 0 1920x1080x24" node debug-irctc.js
