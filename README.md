# Puck

Cross-platform remote workbench built with Electron, React, and TypeScript.

SSH remote access, local terminal, FTP/SFTP file transfer, remote text editing, and resource monitoring. WebDAV/S3 storage, VNC/RDP remote desktop, and Docker/Kubernetes are on the roadmap.

## Development

Dev mode requires four terminals (no single `npm run dev` script):

```bash
# Terminal 1 — renderer hot reload
npm run dev:renderer

# Terminal 2 — main process watch build
npm run dev:main

# Terminal 3 — preload watch build
npm run dev:preload

# Terminal 4 (after builds settle) — launch Electron
npm run electron
```

```bash
npm run build        # Production build (main → preload → renderer)
npm run typecheck    # Type check all processes
```

## Documentation

Developer docs (Chinese): [`docs/dev/`](docs/dev/)
