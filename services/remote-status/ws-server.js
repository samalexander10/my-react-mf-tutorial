import { WebSocketServer } from 'ws';

const PORT = 7001;
const POLL_MS = 3000;
const REMOTES = [
  {
    name: 'trades-remote',
    url: 'http://localhost:5175/assets/remoteEntry.js',
  },
  {
    name: 'angular-remote',
    url: 'http://localhost:4201/remoteEntry.js',
  },
];

const wss = new WebSocketServer({ port: PORT });
const statusByName = new Map();

const broadcast = (message) => {
  const payload = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(payload);
    }
  });
};

const checkRemote = async (remote) => {
  try {
    const res = await fetch(remote.url, {
      method: 'GET',
      cache: 'no-store',
    });

    const contentType = res.headers.get('content-type') || '';
    const isHtml = contentType.includes('text/html');
    const ok = res.ok && !isHtml;

    return { ok, contentType };
  } catch (error) {
    return { ok: false, error: String(error) };
  }
};

const poll = async () => {
  for (const remote of REMOTES) {
    const result = await checkRemote(remote);
    const prev = statusByName.get(remote.name);
    const next = result.ok ? 'up' : 'down';

    statusByName.set(remote.name, next);

    if (prev !== next) {
      broadcast({
        type: 'remote-status',
        name: remote.name,
        status: next,
        meta: result,
        ts: Date.now(),
      });
    }
  }

  const snapshot = REMOTES.map((remote) => ({
    name: remote.name,
    status: statusByName.get(remote.name) || 'unknown',
  }));

  broadcast({
    type: 'remote-status-snapshot',
    remotes: snapshot,
    ts: Date.now(),
  });
};

wss.on('connection', (socket) => {
  console.log('[ws-server] client connected');
  const snapshot = REMOTES.map((remote) => ({
    name: remote.name,
    status: statusByName.get(remote.name) || 'unknown',
  }));

  socket.send(
    JSON.stringify({
      type: 'remote-status-snapshot',
      remotes: snapshot,
      ts: Date.now(),
    }),
  );

  socket.on('close', () => {
    console.log('[ws-server] client disconnected');
  });
});

wss.on('error', (error) => {
  console.error('[ws-server] error:', error);
});

poll();
setInterval(poll, POLL_MS);

console.log(`[ws-server] listening on ws://localhost:${PORT}`);
