# Tab Master PoC (Proof of Concept)

This project demonstrates a browser extension capable of **reading from** and **writing to** all open browser tabs. Due to modern browser security (Same-Origin Policy), a standard webpage cannot access other tabs. This PoC uses the `chrome.scripting` and `chrome.tabs` APIs to bypass these restrictions legitimately via an extension.

## Features
- **Read All Tabs**: Scrapes metadata (Title, H1, Character Count) from every permitted tab.
- **Write All Tabs**: Injects a custom floating notification into every open webpage.
- **Modern UI**: Sleek dark-mode interface with glassmorphism effects.

## How to Install and Run

1.  **Open Chrome Extensions**:
    - Go to `chrome://extensions/` in your browser.
2.  **Enable Developer Mode**:
    - Toggle the switch in the top right corner.
3.  **Load the Extension**:
    - Click **"Load unpacked"**.
    - Select this project directory: `c:\Users\jsgor\Projects\20260212134320`
4.  **Test it**:
    - Open several different websites (e.g., google.com, github.com, a local file).
    - Click the **Tab Master PoC** icon in your extensions toolbar (it might be under the puzzle piece icon 🧩).
    - Use the buttons to "Read" or "Write" across all tabs.

## Files
- `manifest.json`: Configuration and permissions.
- `popup.html`: The user interface.
- `popup.js`: The logic for tab interrogation and injection.
- `background.js`: Background service worker.

## Security Note
This PoC requires `<all_urls>` host permissions to interact with any website. In a production environment, you should limit these permissions to only necessary domains.
