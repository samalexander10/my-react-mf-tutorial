# Microfrontend Module Federation Tutorial

This repo demonstrates a microfrontend architecture using Module Federation to run different JavaScript app types side-by-side in one shell.

## Architecture Overview

```
my-react-mf-tutorial/
├── trades-shell/             # Host app (React + Vite)
├── trades-remote/            # Remote app (React + Vite)
├── angular-remote/           # Remote app (Angular + Webpack)
├── backend/                  # Spring Boot API for trade data
└── services/remote-status/   # WebSocket status broadcaster
```

### How Module Federation Fits

Module Federation allows the shell to load remote modules at runtime from other apps, even if those apps use different frameworks and build tools.

- `trades-shell` dynamically imports React modules from `trades-remote`.
- `trades-shell` dynamically imports a bootstrap function from `angular-remote`.
- Each remote app is built and served independently; the shell only needs the remote entry URLs.

## Apps and Ports

- `trades-shell`: http://localhost:5176
- `trades-remote` (preview): http://localhost:5175
- `angular-remote`: http://localhost:4201
- `backend` (Spring Boot): http://localhost:8080
- `remote-status` (WebSocket): ws://localhost:7001

## Quick Start

### 1) Backend (Spring Boot)

```bash
cd backend
./gradlew bootRun
```

### 2) React Remote (Vite)

The React remote should be served in preview mode so `remoteEntry.js` is available under `/assets`.

```bash
cd trades-remote
npm install
npm run build
npm run preview -- --port 5175
```

### 3) Angular Remote

```bash
cd angular-remote
npm install
npm start
```

### 4) Remote Status Service (WebSocket)

```bash
cd services/remote-status
npm install
npm run dev
```

### 5) Shell (Host)

```bash
cd trades-shell
npm install
npm run dev
```

Open http://localhost:5176.

## Remote Status Service

The `services/remote-status` service monitors remote entry URLs and notifies the shell when remotes go down or come back up.

What it does:

- Polls the remote entry URLs on a fixed interval.
- Publishes a snapshot of current status to all connected WebSocket clients.
- Emits change events when a remote transitions between `up` and `down`.

How the shell uses it:

- The shell connects to `ws://localhost:7001`.
- When a remote transitions to `up`, the shell re-mounts that remote.
- When a remote transitions to `down`, the shell shows a fallback error state.

If you move a remote to a different port or path, update the URLs in [services/remote-status/ws-server.js](services/remote-status/ws-server.js).

## Why This Is Useful

This setup shows that Module Federation is framework-agnostic. You can:

- Mix React and Angular in the same UI.
- Deploy remotes independently.
- Recover from remote outages without reloading the entire shell.

## Notes

- The React remote is served in preview mode so `remoteEntry.js` is served from `/assets`.
- The Angular remote uses Webpack with `@angular-architects/module-federation`.
- The shell uses Vite with `@originjs/vite-plugin-federation`.
