// Mobile JavaScript Optimization Utilities
// Add to your project for enhanced mobile experiences

// Detect device type
const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const isTablet = () => {
  return /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent);
};

const isIOS = () => {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
};

const isAndroid = () => {
  return /Android/.test(navigator.userAgent);
};

// Haptic feedback for mobile interactions
const triggerHaptic = (pattern = 'light') => {
  if (!navigator.vibrate) return;
  
  const patterns = {
    light: [10],
    medium: [20],
    heavy: [50],
    success: [50, 100, 50],
    error: [100, 50, 100],
    double: [30, 100, 30]
  };
  
  navigator.vibrate(patterns[pattern] || patterns.light);
};

// Detect orientation changes
const onOrientationChange = (callback) => {
  window.addEventListener('orientationchange', () => {
    callback(window.innerWidth, window.innerHeight);
  });
  window.addEventListener('resize', () => {
    callback(window.innerWidth, window.innerHeight);
  });
};

// Safe scroll to element on mobile
const scrollToElement = (element, offset = 60) => {
  const elementPosition = element.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({
    top: elementPosition - offset,
    behavior: 'smooth'
  });
};

// Request full-screen support
const requestFullScreen = (element) => {
  const elem = element || document.documentElement;
  if (elem.requestFullscreen) {
    elem.requestFullscreen();
  } else if (elem.webkitRequestFullscreen) {
    elem.webkitRequestFullscreen();
  } else if (elem.mozRequestFullScreen) {
    elem.mozRequestFullScreen();
  } else if (elem.msRequestFullscreen) {
    elem.msRequestFullscreen();
  }
};

// Exit full-screen
const exitFullScreen = () => {
  if (document.exitFullscreen) {
    document.exitFullscreen();
  } else if (document.webkitExitFullscreen) {
    document.webkitExitFullscreen();
  } else if (document.mozCancelFullScreen) {
    document.mozCancelFullScreen();
  } else if (document.msExitFullscreen) {
    document.msExitFullscreen();
  }
};

// Check network connection status
const getNetworkStatus = () => {
  if (!navigator.connection) {
    return { online: navigator.onLine, type: 'unknown' };
  }
  
  return {
    online: navigator.onLine,
    type: navigator.connection.effectiveType,
    saveData: navigator.connection.saveData,
    downlink: navigator.connection.downlink,
    rtt: navigator.connection.rtt
  };
};

// Listen for network changes
const onNetworkChange = (callback) => {
  if (navigator.connection) {
    navigator.connection.addEventListener('change', callback);
  }
  window.addEventListener('online', () => callback({ online: true }));
  window.addEventListener('offline', () => callback({ online: false }));
};

// Copy to clipboard (works on mobile)
const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      triggerHaptic('success');
      return true;
    } else {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (success) triggerHaptic('success');
      return success;
    }
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
};

// Share API (native share on mobile)
const shareContent = async (data) => {
  if (!navigator.share) {
    console.warn('Share API not supported');
    return false;
  }
  
  try {
    await navigator.share({
      title: data.title || 'CyberNews',
      text: data.text || '',
      url: data.url || window.location.href
    });
    triggerHaptic('success');
    return true;
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error('Share failed:', err);
    }
    return false;
  }
};

// Handle mobile back button
const onBackButton = (callback) => {
  window.addEventListener('popstate', callback);
};

// Lock orientation (mobile only)
const lockOrientation = (orientation = 'portrait') => {
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock(orientation).catch(err => {
      console.log('Orientation lock not supported:', err);
    });
  }
};

// Unlock orientation
const unlockOrientation = () => {
  if (screen.orientation && screen.orientation.unlock) {
    screen.orientation.unlock();
  }
};

// Prevent accidental zoom on double tap
const preventDoubleTapZoom = () => {
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (event) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, false);
};

// Utility: Check if running in PWA mode
const isPWAMode = () => {
  return window.navigator.standalone === true || 
         window.matchMedia('(display-mode: standalone)').matches ||
         window.matchMedia('(display-mode: fullscreen)').matches;
};

// Usage Examples:
/*
// Detect mobile
if (isMobile()) {
  console.log('Mobile device detected');
}

// Haptic feedback on button click
button.addEventListener('click', () => {
  triggerHaptic('success');
  // do something
});

// Share content
if (navigator.share) {
  shareButton.addEventListener('click', () => {
    shareContent({
      title: 'CyberNews',
      text: 'Check out this threat',
      url: window.location.href
    });
  });
}

// Network status
onNetworkChange((status) => {
  if (status.online) {
    console.log('Back online');
  } else {
    console.log('Offline mode');
  }
});

// Copy to clipboard
copyButton.addEventListener('click', () => {
  copyToClipboard('Text to copy').then(success => {
    if (success) console.log('Copied!');
  });
});
*/

export {
  isMobile,
  isTablet,
  isIOS,
  isAndroid,
  triggerHaptic,
  onOrientationChange,
  scrollToElement,
  requestFullScreen,
  exitFullScreen,
  getNetworkStatus,
  onNetworkChange,
  copyToClipboard,
  shareContent,
  onBackButton,
  lockOrientation,
  unlockOrientation,
  preventDoubleTapZoom,
  isPWAMode
};
