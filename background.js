// Background service worker for Tab Master PoC
console.log('Tab Master PoC: Background script loaded');

let ws;

function logToBridge(msg) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'EXT_LOG', msg }));
    }
}

function connectBridge() {
    ws = new WebSocket('ws://127.0.0.1:3027/poc-bridge');

    ws.onopen = () => {
        console.log('Tab Master PoC: Connected');
        ws.send(JSON.stringify({ type: 'HELO', handle: '20260212134320' }));
    };

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            logToBridge('Received CMD: ' + data.type);

            if (data.type === 'SUBMIT_TO_TAB') {
                chrome.tabs.query({}, (tabs) => {
                    const targetTab = tabs.find(t => t.active && t.url && t.url.includes('chatgpt.com')) ||
                        tabs.find(t => t.url && t.url.includes(data.url)) ||
                        tabs.find(t => t.url && t.url.includes('chatgpt.com'));

                    if (!targetTab) {
                        logToBridge('Error: No ChatGPT tab found');
                        return;
                    }

                    logToBridge('Found Tab: ' + targetTab.id + ' - ' + targetTab.url);

                    chrome.scripting.executeScript({
                        target: { tabId: targetTab.id },
                        func: (text) => {
                            try {
                                const area = document.querySelector('#prompt-textarea') ||
                                    document.querySelector('div[contenteditable="true"]') ||
                                    document.querySelector('textarea');

                                if (!area) return 'ERR_AREA_NOT_FOUND';

                                area.focus();
                                document.execCommand('selectAll', false, null);
                                document.execCommand('delete', false, null);
                                document.execCommand('insertText', false, text);
                                area.dispatchEvent(new Event('input', { bubbles: true }));

                                // Extremely aggressive click sequence
                                setTimeout(() => {
                                    const selectors = [
                                        '[data-testid="send-button"]',
                                        'button[aria-label="Send prompt"]',
                                        'button.bg-black:has(svg)',
                                        'button:has(svg[viewBox="0 0 24 24"])',
                                        'button[data-state="closed"]'
                                    ];

                                    let btn = null;
                                    for (const s of selectors) {
                                        btn = document.querySelector(s);
                                        if (btn) break;
                                    }

                                    if (!btn) {
                                        const btns = Array.from(document.querySelectorAll('button'));
                                        btn = btns.find(b => b.querySelector('svg') && b.innerText === '');
                                    }

                                    if (btn) {
                                        console.log('Clicking button');
                                        btn.click();
                                        return 'SUCCESS_CLICKED';
                                    } else {
                                        // Final fallback: Enter key
                                        const e = new KeyboardEvent('keydown', { bubbles: true, keyCode: 13, key: 'Enter' });
                                        area.dispatchEvent(e);
                                        return 'SUCCESS_ENTERED';
                                    }
                                }, 800);
                                return 'INIT_OK';
                            } catch (e) {
                                return 'ERR: ' + e.message;
                            }
                        },
                        args: [data.text]
                    }, (results) => {
                        logToBridge('Injection Result: ' + (results?.[0]?.result || 'NONE'));
                    });
                });
            }
        } catch (e) {
            logToBridge('Bridge Error: ' + e.message);
        }
    };

    ws.onclose = () => setTimeout(connectBridge, 2000);
}

connectBridge();
