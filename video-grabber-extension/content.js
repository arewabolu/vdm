// Content script - detects videos and shows grab buttons
(function() {
  'use strict';

  // Prevent multiple injections
  if (window.videoGrabberInjected) return;
  window.videoGrabberInjected = true;

  const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv', '.flv', '.wmv'];
  const VIDEO_MIME_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/x-msvideo', 'video/x-matroska', 'video/x-flv', 'video/quicktime'];

  let activePopup = null;

  // Create download button element
  function createDownloadButton(videoUrl, videoElement) {
    const button = document.createElement('div');
    button.className = 'video-grabber-btn';
    button.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7,10 12,15 17,10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      <span>Download Video</span>
    `;
    
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadVideo(videoUrl);
    });

    return button;
  }

  // Download video function
  function downloadVideo(url) {
    chrome.runtime.sendMessage({
      action: 'downloadVideo',
      url: url,
      filename: getFilenameFromUrl(url)
    });
  }

  // Extract filename from URL
  function getFilenameFromUrl(url) {
    try {
      const parsed = new URL(url);
      const pathname = parsed.pathname;
      const filename = pathname.substring(pathname.lastIndexOf('/') + 1);
      if (filename && filename.includes('.')) {
        return decodeURIComponent(filename);
      }
    } catch (e) {}
    
    // Fallback: generate filename with timestamp
    const ext = VIDEO_EXTENSIONS.find(ext => url.toLowerCase().includes(ext)) || '.mp4';
    return `video_${Date.now()}${ext}`;
  }

  // Show popup near video element
  function showVideoPopup(videoElement, videoUrl) {
    // Remove existing popup
    if (activePopup) {
      activePopup.remove();
    }

    const rect = videoElement.getBoundingClientRect();
    const popup = document.createElement('div');
    popup.className = 'video-grabber-popup';
    popup.style.position = 'fixed';
    popup.style.top = `${rect.top + window.scrollY}px`;
    popup.style.left = `${rect.right + window.scrollX - 150}px`;
    popup.style.zIndex = '2147483647';

    const button = createDownloadButton(videoUrl, videoElement);
    popup.appendChild(button);

    document.body.appendChild(popup);
    activePopup = popup;

    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (activePopup === popup) {
        popup.remove();
        activePopup = null;
      }
    }, 5000);

    // Hide on scroll
    const hideOnScroll = () => {
      popup.remove();
      activePopup = null;
      window.removeEventListener('scroll', hideOnScroll);
    };
    window.addEventListener('scroll', hideOnScroll);
  }

  // Find all video sources on page
  function findVideoSources() {
    const videos = [];
    
    // Check <video> elements
    document.querySelectorAll('video').forEach(video => {
      const src = video.src || video.querySelector('source')?.src;
      if (src) {
        videos.push({ url: src, element: video });
      }
    });

    // Check for video URLs in src attributes
    document.querySelectorAll('[src]').forEach(el => {
      const src = el.src;
      if (src && isVideoUrl(src) && !videos.find(v => v.url === src)) {
        videos.push({ url: src, element: el });
      }
    });

    // Check background-image URLs
    document.querySelectorAll('*').forEach(el => {
      const bgImage = getComputedStyle(el).backgroundImage;
      if (bgImage && bgImage !== 'none') {
        const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
        if (match && isVideoUrl(match[1]) && !videos.find(v => v.url === match[1])) {
          videos.push({ url: match[1], element: el });
        }
      }
    });

    return videos;
  }

  // Check if URL is a video
  function isVideoUrl(url) {
    if (!url) return false;
    const lowerUrl = url.toLowerCase();
    
    // Check extension
    if (VIDEO_EXTENSIONS.some(ext => lowerUrl.endsWith(ext) || lowerUrl.includes(`${ext}?`))) {
      return true;
    }
    
    // Check if it's a data URL with video mime type
    if (lowerUrl.startsWith('data:video/')) {
      return true;
    }
    
    return false;
  }

  // Add hover listeners to video elements
  function addVideoListeners() {
    const videos = findVideoSources();
    
    videos.forEach(({ url, element }) => {
      if (!element.dataset.videoGrabberAdded) {
        element.dataset.videoGrabberAdded = 'true';
        
        element.addEventListener('mouseenter', () => {
          showVideoPopup(element, url);
        });
        
        element.addEventListener('mouseleave', () => {
          // Keep popup visible if mouse is over it
          if (activePopup && !activePopup.matches(':hover')) {
            setTimeout(() => {
              if (activePopup && !activePopup.matches(':hover')) {
                activePopup.remove();
                activePopup = null;
              }
            }, 200);
          }
        });
      }
    });
  }

  // Listen for messages from background/popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'scanForVideos') {
      const videos = findVideoSources();
      sendResponse(videos.map(v => v.url));
    } else if (request.action === 'highlightVideos') {
      addVideoListeners();
      sendResponse({ success: true });
    }
  });

  // Initial scan
  setTimeout(addVideoListeners, 500);
  
  // Re-scan on dynamic content
  const observer = new MutationObserver(() => {
    setTimeout(addVideoListeners, 500);
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

})();
