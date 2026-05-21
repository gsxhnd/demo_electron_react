/**
 * Phase 1 — xterm.js 封装：
 * - **Local**：`ptyLocalCreate` + `onPtyLocalData`（主进程 node-pty）
 * - **SSH**：仅订阅 `onSshData`；Shell 流由 `SessionView` 在挂载时 `sshShellStart` 打开
 *
 * 字体 / 滚动 / 光标 / 铃声来自设置；Windows 本地 Shell 类型由 `windowsShell` 传入并在主进程解析为可执行文件。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";

export type XtermMode =
  | { kind: "local" }
  | { kind: "ssh"; connectionId: string };

export interface XtermPaneProps {
  mode: XtermMode;
  fontSize: number;
  fontFamily: string;
  scrollback: number;
  cursorStyle?: "block" | "underline" | "bar";
  cursorBlink?: boolean;
  terminalType?: string;
  windowsShell?: "powershell" | "cmd" | "wsl";
  /** Theme color overrides for xterm.js */
  theme?: {
    background?: string;
    foreground?: string;
    cursor?: string;
    selectionBackground?: string;
  };
  onExit?: (error?: Error) => void;
}

interface ContextMenuState {
  open: boolean;
  x: number;
  y: number;
}

export function XtermPane({
  mode,
  fontSize,
  fontFamily,
  scrollback,
  cursorStyle = "block",
  cursorBlink = true,
  terminalType = "xterm-256color",
  windowsShell,
  theme,
  onExit,
}: XtermPaneProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef<string | null>(null);
  const termRef = useRef<Terminal | null>(null);
  const [ctxMenu, setCtxMenu] = useState<ContextMenuState>({
    open: false,
    x: 0,
    y: 0,
  });

  const closeCtxMenu = useCallback(() => {
    setCtxMenu((prev) => ({ ...prev, open: false }));
  }, []);

  const handleContextCopy = useCallback(() => {
    const sel = termRef.current?.getSelection();
    if (sel) void navigator.clipboard.writeText(sel);
    closeCtxMenu();
  }, [closeCtxMenu]);

  const handleContextPaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      termRef.current?.paste(text);
    } catch {
      /* clipboard read may fail */
    }
    closeCtxMenu();
  }, [closeCtxMenu]);

  const handleContextClear = useCallback(() => {
    termRef.current?.clear();
    closeCtxMenu();
  }, [closeCtxMenu]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const term = new Terminal({
      fontSize,
      fontFamily,
      scrollback,
      cursorBlink,
      cursorStyle,
      allowProposedApi: true,
      theme: theme ?? {},
    });
    termRef.current = term;

    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(el);
    fit.fit();

    const unsubs: Array<() => void> = [];

    term.onData((d) => {
      if (mode.kind === "local") {
        const sid = sessionIdRef.current;
        if (sid) void window.api.pty.write(sid, d);
      } else {
        void window.api.ssh.shellWrite(mode.connectionId, d);
      }
    });

    const applyResize = () => {
      fit.fit();
      const { cols, rows } = term;
      if (mode.kind === "local") {
        const sid = sessionIdRef.current;
        if (sid) void window.api.pty.resize(sid, cols, rows);
      } else {
        void window.api.ssh.shellResize(mode.connectionId, cols, rows);
      }
    };

    const ro = new ResizeObserver(() => applyResize());
    ro.observe(el);

    // Right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      setCtxMenu({ open: true, x: e.clientX, y: e.clientY });
    };
    term.element?.addEventListener("contextmenu", handleContextMenu);

    async function boot() {
      if (mode.kind === "local") {
        try {
          const { sessionId } = await window.api.pty.create({
            cols: term.cols,
            rows: term.rows,
            shell: windowsShell,
            term: terminalType,
          });
          sessionIdRef.current = sessionId;
          unsubs.push(
            window.api.pty.onData(({ sessionId: sid, data }) => {
              if (sid === sessionId) term.write(new Uint8Array(data));
            }),
          );
          unsubs.push(
            window.api.pty.onExit(({ sessionId: sid }) => {
              if (sid === sessionId) onExit?.();
            }),
          );
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : "PTY creation failed";
          onExit?.(new Error(msg));
        }
      } else {
        unsubs.push(
          window.api.ssh.onData(({ connectionId, data }) => {
            if (connectionId === mode.connectionId)
              term.write(new Uint8Array(data));
          }),
        );
        unsubs.push(
          window.api.ssh.onShellExit(({ connectionId }) => {
            if (connectionId === mode.connectionId) onExit?.();
          }),
        );
        applyResize();
      }
    }

    void boot();

    return () => {
      ro.disconnect();
      term.element?.removeEventListener("contextmenu", handleContextMenu);
      unsubs.forEach((u) => u());
      if (mode.kind === "local" && sessionIdRef.current) {
        void window.api.pty.kill(sessionIdRef.current);
        sessionIdRef.current = null;
      }
      term.dispose();
      termRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode.kind,
    mode.kind === "ssh" ? mode.connectionId : "local",
    fontSize,
    fontFamily,
    scrollback,
    cursorStyle,
    cursorBlink,
    terminalType,
    windowsShell,
  ]);

  return (
    <>
      <div
        ref={wrapRef}
        className="h-full min-h-[120px] w-full overflow-hidden rounded-md bg-background p-1"
      />
      {ctxMenu.open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default border-0 bg-transparent p-0"
            aria-label="Close context menu"
            onClick={closeCtxMenu}
            onContextMenu={(e) => {
              e.preventDefault();
              closeCtxMenu();
            }}
          />
          <div
            role="menu"
            className="fixed z-50 min-w-[140px] overflow-hidden rounded-md border border-border bg-popover p-1 shadow-md"
            style={{ left: ctxMenu.x, top: ctxMenu.y }}
          >
            <button
              type="button"
              role="menuitem"
              className="flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-xs outline-none hover:bg-accent"
              onClick={handleContextCopy}
            >
              Copy
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-xs outline-none hover:bg-accent"
              onClick={handleContextPaste}
            >
              Paste
            </button>
            <div className="mx-1 my-0.5 h-px bg-border" />
            <button
              type="button"
              role="menuitem"
              className="flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-xs outline-none hover:bg-accent"
              onClick={handleContextClear}
            >
              Clear
            </button>
          </div>
        </>
      )}
    </>
  );
}
