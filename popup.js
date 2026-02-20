document.addEventListener('DOMContentLoaded', async () => {
    const tabCountEl = document.getElementById('tabCount');
    const logsEl = document.getElementById('logs');
    const readBtn = document.getElementById('readTabs');
    const writeBtn = document.getElementById('writeTabs');

    function log(message, type = 'info') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        logsEl.prepend(entry);
    }

    function logTab(title, url) {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'tab-title';
        titleSpan.textContent = title || 'Untitled Tab';
        const urlSpan = document.createElement('span');
        urlSpan.className = 'tab-url';
        urlSpan.textContent = url;
        entry.appendChild(titleSpan);
        entry.appendChild(urlSpan);
        logsEl.prepend(entry);
    }

    // Initialize tab count
    async function updateTabCount() {
        const tabs = await chrome.tabs.query({});
        tabCountEl.textContent = `${tabs.length} tabs detected`;
    }
    updateTabCount();

    // READ Tabs
    readBtn.addEventListener('click', async () => {
        log('Scanning tabs...', 'info');
        const tabs = await chrome.tabs.query({});
        const scrapedData = [];

        for (const tab of tabs) {
            try {
                if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
                    continue;
                }

                const results = await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: () => {
                        return {
                            title: document.title,
                            url: window.location.href,
                            h1: document.querySelector('h1')?.innerText || 'No H1 found',
                            content: document.body.innerText.substring(0, 5000) // Get more content
                        };
                    }
                });

                const info = results[0].result;
                scrapedData.push(info);
                logTab(`[Read] ${info.title}`, `H1: ${info.h1}`);
            } catch (err) {
                log(`Error reading tab ${tab.id}: ${err.message}`, 'info');
            }
        }

        // Send to bridge
        try {
            await fetch('http://127.0.0.1:3027/write', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'READ_RESULT', data: scrapedData })
            });
            log('Sent to bridge!', 'success');
        } catch (err) {
            log('Bridge Error: ' + err.message, 'error');
        }
    });

    // WRITE to Tabs
    writeBtn.addEventListener('click', async () => {
        const message = "PoC: This message was written by the Tab Master Extension!";
        log('Writing to tabs...', 'info');

        const tabs = await chrome.tabs.query({});

        for (const tab of tabs) {
            try {
                if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) continue;

                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: (msg) => {
                        // Create a floating notification in the tab
                        let notify = document.getElementById('poc-notification');
                        if (!notify) {
                            notify = document.createElement('div');
                            notify.id = 'poc-notification';
                            Object.assign(notify.style, {
                                position: 'fixed',
                                top: '20px',
                                right: '20px',
                                background: 'rgba(99, 102, 241, 0.9)',
                                color: 'white',
                                padding: '16px',
                                borderRadius: '12px',
                                zIndex: '999999',
                                fontFamily: 'sans-serif',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                backdropFilter: 'blur(8px)',
                                transition: 'all 0.5s ease'
                            });
                            document.body.appendChild(notify);
                        }
                        notify.textContent = msg;

                        // Flash effect
                        notify.style.transform = 'scale(1.1)';
                        setTimeout(() => notify.style.transform = 'scale(1)', 500);
                    },
                    args: [message]
                });
                log(`Success: Written to ${tab.title || tab.id}`, 'success');
            } catch (err) {
                log(`Error writing to tab ${tab.id}: ${err.message}`, 'info');
            }
        }
    });
});
