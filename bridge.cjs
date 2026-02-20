const WebSocket = require('ws');
const http = require('http');

let lastScrape = null;

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.url === '/write' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const data = JSON.parse(body);
            if (data.type === 'READ_RESULT') {
                lastScrape = data.data;
            }
            console.log(`\n[COMMAND] -> BROADCASTING: ${data.type}`);
            broadcast(data);
            res.end(JSON.stringify({ success: true }));
        });
    } else if (req.url === '/last-scrape') {
        res.end(JSON.stringify(lastScrape));
    } else {
        res.writeHead(404);
        res.end();
    }
});

const wss = new WebSocket.Server({ noServer: true });
let clients = [];

server.on('upgrade', (request, socket, head) => {
    if (request.url === '/poc-bridge') {
        wss.handleUpgrade(request, socket, head, (ws) => {
            clients.push(ws);
            console.log('\n--- Extension Connected ---');

            ws.on('message', (msg) => {
                const data = JSON.parse(msg);
                if (data.type === 'HELO') {
                    console.log(`[IDENTITY] ${data.handle}`);
                } else if (data.type === 'EXT_LOG') {
                    console.log(`[EXT_LOG] ${data.msg}`);
                } else if (data.type === 'READ_RESULT') {
                    lastScrape = data.data;
                    console.log('[READ_RESULT] Received');
                }
            });

            ws.on('close', () => {
                clients = clients.filter(c => c !== ws);
                console.log('--- Extension Disconnected ---');
            });
        });
    }
});

function broadcast(data) {
    if (clients.length === 0) {
        console.log('[WARN] No extensions connected to receive broadcast!');
    }
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

server.listen(3027, '127.0.0.1', () => {
    console.log('Bridge running on http://127.0.0.1:3027');
});
