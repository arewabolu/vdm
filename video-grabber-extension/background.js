// Background service worker - handles downloads
chrome.runtime.onInstalled.addListener(() => {
  console.log('Video Grabber extension installed');
});

// Handle download requests from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'downloadVideo') {
    handleDownload(request.url, request.filename);
    sendResponse({ success: true });
  } else if (request.action === 'getVideos') {
    // Forward message to content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'scanForVideos' }, (response) => {
          sendResponse(response);
        });
      }
    });
    return true; // Keep channel open for async response
  }
  return true;
});

// Handle download with Chrome's downloads API
function handleDownload(url, filename) {
  const downloadOptions = {
    url: url,
    filename: filename || `video_${Date.now()}.mp4`,
    saveAs: false // Set to true if you want to prompt for location each time
  };

  chrome.downloads.download(downloadOptions, (downloadId) => {
    if (chrome.runtime.lastError) {
      console.error('Download failed:', chrome.runtime.lastError);
      
      // Fallback: try to open in new tab for browser to handle
      chrome.tabs.create({ url: url });
    } else {
      console.log('Download started:', downloadId);
      
      // Monitor download progress
      chrome.downloads.onChanged.addListener((delta) => {
        if (delta.id === downloadId && delta.state && delta.state.current === 'complete') {
          console.log('Download completed:', downloadId);
        }
      });
    }
  });
}

// Add context menu item for videos
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'downloadVideo',
    title: 'Download Video with Video Grabber',
    contexts: ['video']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'downloadVideo' && info.srcUrl) {
    handleDownload(info.srcUrl, getFilenameFromUrl(info.srcUrl));
  }
});

function getFilenameFromUrl(url) {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname;
    const filename = pathname.substring(pathname.lastIndexOf('/') + 1);
    if (filename && filename.includes('.')) {
      return decodeURIComponent(filename);
    }
  } catch (e) {}
  
  return `video_${Date.now()}.mp4`;
}
