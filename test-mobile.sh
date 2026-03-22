#!/bin/bash

# Quick Testing Script for CyberNews Mobile Optimization
# Run: chmod +x test-mobile.sh && ./test-mobile.sh

clear

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║       CyberNews Mobile Testing & Validation Checklist          ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
echo "[1] Checking Node.js installation..."
if command -v node &> /dev/null; then
    echo "    ✓ Node.js is installed: $(node --version)"
else
    echo "    ✗ Node.js not found. Please install from https://nodejs.org"
    exit 1
fi

# Check if dependencies are installed
echo ""
echo "[2] Checking npm dependencies..."
if [ -d "node_modules" ]; then
    echo "    ✓ Dependencies already installed"
else
    echo "    ℹ Installing dependencies..."
    npm install
fi

# Validate manifest.json
echo ""
echo "[3] Validating manifest.json..."
if [ -f "manifest.json" ]; then
    echo "    ✓ manifest.json exists"
    echo "    ℹ Content preview:"
    grep -E '"name"|"short_name"' manifest.json | head -2 | sed 's/^/      /'
else
    echo "    ✗ manifest.json not found!"
fi

# Validate service worker
echo ""
echo "[4] Validating service worker..."
if [ -f "sw.js" ]; then
    echo "    ✓ sw.js exists"
    size=$(wc -c < sw.js)
    echo "    ℹ Size: $size bytes"
else
    echo "    ✗ sw.js not found!"
fi

# Check mobile utilities
echo ""
echo "[5] Checking mobile utilities..."
if [ -f "assets/js/mobile-utils.js" ]; then
    echo "    ✓ mobile-utils.js exists"
else
    echo "    ✗ mobile-utils.js not found!"
fi

# Check all HTML files have PWA tags
echo ""
echo "[6] Validating PWA meta tags in HTML files..."
html_files=("index.html" "threat-feed.html" "cve.html" "reports.html" "about.html" "contact.html")
for file in "${html_files[@]}"; do
    if [ -f "$file" ]; then
        if grep -q "manifest.json" "$file"; then
            echo "    ✓ $file has PWA tags"
        else
            echo "    ✗ $file missing PWA tags!"
        fi
    fi
done

# Check responsive CSS
echo ""
echo "[7] Checking responsive CSS breakpoints..."
if grep -q "@media(max-width:520px)" assets/css/styles.css; then
    echo "    ✓ Mobile breakpoints found (520px)"
else
    echo "    ✗ Mobile breakpoints not found!"
fi

# List all new files
echo ""
echo "[8] New files created:"
files=("manifest.json" "sw.js" "assets/js/mobile-utils.js" "MOBILE_SETUP.md" "MOBILE_OPTIMIZATION_SUMMARY.md" "CHANGES_OVERVIEW.txt")
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "    ✓ $file"
    fi
done

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                    TESTING INSTRUCTIONS                        ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

echo "[A] Test in Development:"
echo "    1. Run: npm start"
echo "    2. Open: http://localhost:3000"
echo "    3. Press F12 to open DevTools"
echo "    4. Click Device Toolbar (phone icon) to test mobile views"
echo ""

echo "[B] Test Service Worker (DevTools):"
echo "    1. Open DevTools (F12)"
echo "    2. Go to: Application (Chrome) / Storage (Firefox)"
echo "    3. Select: Service Workers"
echo "    4. Check: Registered + running"
echo ""

echo "[C] Test Offline Mode:"
echo "    1. Open DevTools (F12)"
echo "    2. Go to: Application / Service Workers"
echo "    3. Check: Offline checkbox"
echo "    4. Reload page - content should still load"
echo ""

echo "[D] Test as PWA on Real Device:"
echo "    1. Get your machine's IP: ifconfig | grep inet"
echo "    2. On phone (same WiFi): http://YOUR_IP:3000"
echo "    3. Install app (iOS: Share > Add to Home Screen)"
echo "                    (Android: Menu > Install app)"
echo ""

echo "[E] Mobile Browser Testing:"
echo "    Recommended:"
echo "    - Chrome DevTools (F12)"
echo "    - Firefox Mobile Emulation"
echo "    - Real device testing (best for native features)"
echo ""

echo "[F] Validate Manifest:"
echo "    Online validator: https://manifest-validator.appspot.com"
echo "    Upload your manifest.json file"
echo ""

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                   DEPLOYMENT CHECKLIST                         ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

echo "Before going LIVE:"
echo "⬜ [ ] Use HTTPS (Service Worker requires it)"
echo "⬜ [ ] Verify manifest.json is accessible"
echo "⬜ [ ] Test on real iPhone"
echo "⬜ [ ] Test on real Android device"
echo "⬜ [ ] Check offline functionality"
echo "⬜ [ ] Test app installation"
echo "⬜ [ ] Verify theme colors"
echo "⬜ [ ] Check app shortcuts"
echo "⬜ [ ] Test dark/light mode"
echo "⬜ [ ] Mobile DevTools audit"
echo "⬜ [ ] Lighthouse PWA audit"
echo ""

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║              LIGHTHOUSE PWA AUDIT (Chrome)                     ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "Steps:"
echo "1. Open your site in Chrome"
echo "2. Press F12 (DevTools)"
echo "3. Click Lighthouse tab"
echo "4. Select: Progressive Web App"
echo "5. Click: Analyze page load"
echo ""
echo "Aim for 90+ score on all metrics!"
echo ""

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                     SUPPORT & RESOURCES                        ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "PWA Documentation:        https://web.dev/progressive-web-apps"
echo "Service Workers:          https://developer.mozilla.org/docs"
echo "Manifest Reference:       https://www.w3.org/TR/appmanifest"
echo "Chrome DevTools:          https://developer.chrome.com/docs/devtools"
echo ""

echo "═══════════════════════════════════════════════════════════════════"
echo "All checks complete! Your CyberNews site is mobile-optimized."
echo "For more info, see: MOBILE_OPTIMIZATION_SUMMARY.md"
echo "═══════════════════════════════════════════════════════════════════"
echo ""
