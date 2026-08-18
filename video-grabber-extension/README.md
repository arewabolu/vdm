# Video Link Grabber - Chrome Extension

A Chrome extension that allows you to grab video links directly from web pages and download videos with an IDM-style popup interface.

## Features

- **Automatic Video Detection**: Automatically scans web pages for video elements and video URLs
- **IDM-Style Popups**: Hover over any video to see a download button popup appear at the top-right corner
- **Popup Interface**: Click the extension icon to see all detected videos on the page
- **Context Menu Support**: Right-click on videos to download them directly
- **Multiple Format Support**: Supports MP4, WebM, OGG, MOV, AVI, MKV, FLV, WMV and more
- **Clean UI**: Beautiful gradient design with smooth animations

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the `video-grabber-extension` folder
5. The extension icon should now appear in your toolbar

## Usage

### Method 1: Hover Popup (IDM-style)
1. Navigate to any webpage with video content
2. Hover your mouse over a video element
3. A purple gradient "Download Video" button will appear at the top-right of the video
4. Click the button to download the video

### Method 2: Extension Popup
1. Click the Video Grabber extension icon in your toolbar
2. View all detected videos on the current page
3. Click "Download" next to any video URL

### Method 3: Context Menu
1. Right-click on any video element
2. Select "Download Video with Video Grabber"
3. The download will start automatically

## File Structure

```
video-grabber-extension/
├── manifest.json      # Extension configuration
├── background.js      # Service worker for handling downloads
├── content.js         # Content script for video detection
├── styles.css         # Styling for popups
├── popup.html         # Extension popup UI
├── popup.js           # Popup functionality
└── icons/             # Extension icons (PNG format)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## How It Works

1. **Content Script** (`content.js`): 
   - Injected into every webpage
   - Scans for `<video>` elements and video URLs
   - Shows hover popups near detected videos
   - Listens for dynamic content changes

2. **Background Service Worker** (`background.js`):
   - Handles download requests
   - Uses Chrome's Downloads API
   - Manages context menu items

3. **Popup** (`popup.html`, `popup.js`):
   - Displays all detected videos on the current page
   - Allows manual download initiation

## Permissions

The extension requires the following permissions:
- `activeTab`: Access the current tab to scan for videos
- `downloads`: Download video files
- `contextMenus`: Add right-click menu items
- `storage`: Store extension settings
- `<all_urls>`: Detect videos on any website

## Notes

- Some streaming services use encrypted or segmented video (HLS, DASH) which may not be downloadable as a single file
- Videos protected by CORS policies may require additional handling
- For best results, play the video first to ensure all sources are loaded

## Troubleshooting

**No videos detected?**
- Try playing the video first
- Refresh the page
- Click "Rescan Page" in the extension popup

**Download fails?**
- Some websites block direct downloads
- The video might be using a streaming protocol
- Check browser console for error messages

## Development

To modify the extension:
1. Make changes to the source files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the Video Grabber card
4. Test your changes

## License

This project is provided as-is for educational purposes.
