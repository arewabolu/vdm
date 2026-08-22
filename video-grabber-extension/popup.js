// Popup script - displays found videos and allows downloads
document.addEventListener('DOMContentLoaded', () => {
  scanForVideos();
  
  document.getElementById('scanBtn').addEventListener('click', () => {
    scanForVideos();
  });
});

function scanForVideos() {
  const videoList = document.getElementById('videoList');
  videoList.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Scanning for videos...</p>
    </div>
  `;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    
    chrome.tabs.sendMessage(tabs[0].id, { action: 'scanForVideos' }, (response) => {
      if (chrome.runtime.lastError || !response || response.length === 0) {
        showNoVideos();
        return;
      }
      
      displayVideos(response);
    });
  });
}

function showNoVideos() {
  const videoList = document.getElementById('videoList');
  videoList.innerHTML = `
    <div class="no-videos">
      <p>No videos found on this page.</p>
      <p style="margin-top: 8px; font-size: 11px; opacity: 0.7;">Try playing the video first or refresh the page.</p>
    </div>
  `;
}

function displayVideos(videos) {
  const videoList = document.getElementById('videoList');
  
  // Remove duplicates
  const uniqueVideos = [...new Set(videos)];
  
  if (uniqueVideos.length === 0) {
    showNoVideos();
    return;
  }
  
  videoList.innerHTML = '';
  
  uniqueVideos.forEach((url, index) => {
    const item = document.createElement('div');
    item.className = 'video-item';
    
    const urlDiv = document.createElement('div');
    urlDiv.className = 'video-url';
    urlDiv.textContent = truncateUrl(url, 60);
    urlDiv.title = url;
    
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'download-btn';
    downloadBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7,10 12,15 17,10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      Download
    `;
    
    downloadBtn.addEventListener('click', () => {
      downloadVideo(url);
    });
    
    item.appendChild(urlDiv);
    item.appendChild(downloadBtn);
    videoList.appendChild(item);
  });
}

function truncateUrl(url, maxLength) {
  if (url.length <= maxLength) return url;
  return url.substring(0, maxLength - 3) + '...';
}

function downloadVideo(url) {
  const filename = getFilenameFromUrl(url);
  
  chrome.runtime.sendMessage({
    action: 'downloadVideo',
    url: url,
    filename: filename
  }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('Download failed:', chrome.runtime.lastError);
      // Fallback: open in new tab
      chrome.tabs.create({ url: url });
    }
  });
}

function getFilenameFromUrl(url) {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname;
    const filename = pathname.substring(pathname.lastIndexOf('/') + 1);
    if (filename && filename.includes('.')) {
      return decodeURIComponent(filename);
    }
  } catch (e) {}
  
  const ext = getVideoExtension(url) || '.mp4';
  return `video_${Date.now()}${ext}`;
}

function getVideoExtension(url) {
  const extensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv', '.flv', '.wmv'];
  const lowerUrl = url.toLowerCase();
  
  for (const ext of extensions) {
    if (lowerUrl.includes(ext)) {
      return ext;
    }
  }
  
  return null;
}
