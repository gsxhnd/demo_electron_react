# AGENTS.md

## Project

**Puck** — Electron + React cross-platform desktop app. Product focus: **SSH & SFTP** remote access; **Docker** and **Kubernetes** are planned with **milestone priority before WebDAV**; **WebDAV** and **S3-compatible** storage follow. Three-process architecture: main, preload, renderer.

## Architecture

```
src/
  main/                  Electron main process (Node.js CJS)
    index.ts               App lifecycle, window, IPC registration, menu
    config-manager.ts      Config read/write (userData/config.json, .bak on corruption)
    pty-handlers.ts        Local PTY IPC handlers (lives directly in main/, not handlers/)
    ssh-connection-manager.ts  SSH connection lifecycle
    known-hosts-manager.ts     Fingerprint store
    app-menu.ts            Application menu
    logger.ts              Winston logger
    dev-extensions.ts      React DevTools loader (dev only)
    handlers/              IPC handler modules (registered in index.ts)
      settings-handler.ts
      ssh-handler.ts           SSH connect/disconnect/shell
      sftp-handler.ts          SFTP file operations (list/read/write/mkdir/rename/stat/upload/download)
      ssh-sftp-handler.ts      Combined SSH+SFTP registration wrapper
      local-files-handler.ts
      dialog-handler.ts
      log-handler.ts
      window-chrome-handler.ts
  preload/
    index.ts               contextBridge entry — exposes `window.api`
    api/                   One module per domain: settings, window, ssh, sftp, pty, dialogs,
                           hosts, known-hosts, local-files, log — aggregated in api/index.ts
  shared/
    types.ts               Shared type definitions (both processes)
    ipc.ts                 IPC channel name constants
    shell-chrome.ts        Platform-specific shell chrome constants (header heights, traffic light positions)
    build.ts               isDev / rendererUrl — injected by Vite `define` at build time
  renderer/
    store/index.ts         Zustand store (global state + 5 slices)
    store/types.ts         AppStore, SettingsSlice, NavigationSlice, SessionSlice, NotificationSlice, UiSlice
    routes.tsx             HashRouter routes (dashboard, connections, local-terminal,
                           sessions, session/:connectionId, files)
                           Settings is NOT a route — it opens as a Dialog.
    layout/                Workbench shell (3-column panel layout)
      WorkbenchLayout.tsx   Main layout with ResizablePanelGroup
      headers/WorkbenchTitleBar.tsx  Unified title bar (macOS traffic-light + Win/Linux menubar + WinControls)
      ActivityBar.tsx       Vertical icon navigation (Dashboard/Connections/Terminal/Sessions/Files + Settings gear)
      PrimarySidebar.tsx    Context-aware sidebar (collapsible)
      SessionTabs.tsx       Horizontal tab bar for sessions
      PanelContainer.tsx    Router Outlet wrapper
      SecondPanel.tsx       Right panel (Properties/Transfers/Diagnostics tabs)
      StatusBar.tsx         28px footer
      controls/
        AppMenubar.tsx       Win/Linux File/Edit/View/Help menubar
        WinControls.tsx      Win/Linux minimize/maximize/close buttons
        PrimaryPanelToggle.tsx  Collapse/expand toggle for primary panel
        SecondPanelToggle.tsx   Toggle button for second panel
    views/                 Feature views (Dashboard, Connections, LocalTerminal, Session, SessionsOverview, Files)
    components/            Reusable UI
      terminal/XtermPane.tsx  xterm.js wrapper
      terminal/TerminalPanel.tsx  Unified terminal panel (local/SSH)
      sftp/SftpTreeView.tsx
      editor/RemoteMonacoEditor.tsx
      session/             SessionView sub-components (SessionShellPanel, SessionEditorPanel, SftpPane, TransferQueue, etc.)
      settings/            Settings dialog + sections (Appearance, Terminal, Editor, Hosts)
      files/LocalFilesPane.tsx
      dashboard/           Dashboard sub-components
      connections/         Connection UI (AddHostDialog)
      notification/        ToastContainer, NotificationPopover
      command-palette/CommandPalette.tsx
      ui/                  shadcn/ui components (button, dialog, sidebar, command, etc.)
    hooks/                 Custom hooks (keyboard shortcuts, theme)
    i18n/                  Translation strings (en, zh)
    lib/
      shell-chrome.ts      Renders platform detection + chrome constants for use in components
      utils.ts             cn() / cva helpers
themes/                    Theme JSON files (loaded by main process)
```

## Commands

There is **no single `npm run dev` script**. Dev mode requires four terminals:

```bash
# Terminal 1 — renderer hot-reload
npm run dev:renderer

# Terminal 2 — main process watch build
npm run dev:main

# Terminal 3 — preload watch build
npm run dev:preload

# Terminal 4 (after builds settle) — launch Electron
npm run electron
```

```bash
npm run build          # Production build: main → preload → renderer (sequential)
npm run build:main     # Build only main process
npm run build:preload  # Build only preload script
npm run build:renderer # Build only renderer process
npm run typecheck      # tsc --noEmit (root tsconfig.json — covers all processes)
npm run lint           # ESLint check
npm run format         # Prettier format (prettier-plugin-tailwindcss enabled)
npm run make           # Build + package with electron-forge
npm run publish        # Build + publish GitHub release (draft)
```

Always run `npm run build` after changes — it catches type errors, import issues, and bundling failures across all three processes. `npm run typecheck` for strict type checks (`strict: true`).

**Quality**: TypeScript strict, ESLint with React hooks + refresh plugins, Prettier + tailwindcss plugin. No test framework exists yet.

## Key Patterns

- **IPC flow**: Renderer calls `window.api.*` → preload `api/` → `ipcMain.handle` → main process handlers.
- **Adding a feature** requires:
  1. `src/shared/ipc.ts` — add channel constant
  2. `src/main/handlers/` — add handler and register in `src/main/index.ts`
  3. `src/preload/api/` — add API module, wire into `src/preload/api/index.ts`
  4. `src/renderer/store/` — add state/action in existing slice or new slice
- **State management**: Zustand store with 5 domain slices — `createSettingsSlice`, `createNavigationSlice`, `createSessionSlice`, `createNotificationSlice`, `createUiSlice`. Actions call `window.api.*` which trigger main process handlers via IPC.
- **Routing**: `HashRouter` — routes in `src/renderer/routes.tsx`. Settings opens as a Dialog (no route). Session routes: `/session/:connectionId`.
- **Path aliases**: `@shared/*` → `src/shared/*`, `@renderer/*` → `src/renderer/*` (vite configs + tsconfig).
- **Per-process tsconfig**: `tsconfig.main.json`, `tsconfig.preload.json`, `tsconfig.renderer.json` extend root `tsconfig.json`.
- **CJS output**: main and preload build to CJS (`format: 'cjs'`). Renderer builds ESM.
- **`isDev` / `rendererUrl`**: injected by Vite `define` in `vite.main.config.ts`. Dev renderer URL is `http://localhost:5173`.
- **`ssh2` and `node-pty`**: externalized from Vite bundle (native modules, loaded at runtime by Electron).

## Shell Layout

The current shell uses a **unified title bar** (`WorkbenchTitleBar`) across all three panels. Platform chrome:

| Constant | Source |
|----------|--------|
| Header heights (macOS 38px, Win/Linux 32px) | `src/shared/shell-chrome.ts` → `SHELL_CHROME` |
| Platform detection | `src/renderer/lib/shell-chrome.ts` → `isDarwin` / `isDesktopChrome` |
| Traffic light padding (macOS: 76px) | `src/shared/shell-chrome.ts` |

- **macOS**: `titleBarStyle: "hiddenInset"`, traffic light inset via `trafficLightPosition`
- **Win/Linux**: `titleBarStyle: "hidden"`, in-window AppMenubar + WinControls in the unified title bar
- **SecondPanel** has no dedicated header — title bar and window controls are unified
- **PrimarySidebar** width: 248px. **SecondPanel** width: 280px (default)

## Conventions

- Components: `export function` (not `export default`). Named imports throughout.
- File naming: components/renderer use PascalCase `.tsx`, utilities use kebab-case `.ts`
- IPC channels: `domain:action` format (e.g. `ssh:connect`, `sftp:list`), defined in `src/shared/ipc.ts`
- `contextIsolation: true`, `nodeIntegration: false` — preload is the ONLY bridge
- Config: `app.getPath('userData')/config.json` with `.bak` auto-backup on corruption
- SSH host profiles: `AppSettings.hosts[]` (config.json). Fingerprints: `known_hosts.json` via `known-hosts-manager.ts`
- Toast notifications: `sonner` via `ToastContainer`. Toast actions in `notification-slice.ts`.
- Icons: `lucide-react`. Animation: `motion/react`. Styling: Tailwind v4 + SCSS modules.
