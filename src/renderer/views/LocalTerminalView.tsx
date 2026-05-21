/**
 * 本地 PTY 会话视图（Phase 1 — 与 `SessionView` 共用 `TerminalPanel` / `XtermPane`）。
 * 管理本地终端状态生命周期：connecting → connected → disconnected/failed。
 * 子进程退出后提供「新建 Shell」以重新挂载终端，无需离开路由。
 */
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle, RotateCw } from "lucide-react";
import { useAppStore } from "../store";
import { useShallow } from "zustand/react/shallow";
import { TerminalPanel } from "../components/terminal/TerminalPanel";
import { Button } from "../components/ui/button";
import styles from "./LocalTerminalView.module.scss";

type LocalTermStatus = "connecting" | "connected" | "disconnected" | "failed";

export function LocalTerminalView() {
  const { t } = useTranslation();
  const { settings, addToast } = useAppStore(
    useShallow((s) => ({ settings: s.settings, addToast: s.addToast })),
  );
  const term = settings?.terminal;
  const [terminalKey, setTerminalKey] = useState(0);
  const [localStatus, setLocalStatus] = useState<LocalTermStatus>("connecting");
  const [exitError, setExitError] = useState<string | null>(null);
  const [detectedShellName, setDetectedShellName] = useState<string>("shell");

  const spawnNewLocalShell = useCallback(() => {
    setLocalStatus("connecting");
    setExitError(null);
    setTerminalKey((k) => k + 1);
    addToast(t("localTerminal.shellRestarted"), "success");
  }, [addToast, t]);

  const handleTerminalExit = useCallback((error?: Error) => {
    if (error) {
      setLocalStatus("failed");
      setExitError(error.message);
    } else {
      setLocalStatus("disconnected");
    }
  }, []);

  // Detect the local shell on mount
  useEffect(() => {
    void window.api.pty.detectShell().then((detection) => {
      setDetectedShellName(detection.current.name);
    });
  }, []);

  const isRunning = localStatus === "connecting" || localStatus === "connected";

  return (
    <div className={styles.wrap}>
      {!isRunning ? (
        <div className={styles.exitedBar} role="status">
          <div className={styles.exitedMessage}>
            <AlertCircle size={16} />
            <span className={styles.exitedHint}>
              {exitError ?? t("localTerminal.exitedHint")}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={spawnNewLocalShell}
          >
            <RotateCw size={14} className="mr-1" />
            {t("localTerminal.restart")}
          </Button>
        </div>
      ) : null}
      <div className={styles.term}>
        {isRunning ? (
          <TerminalPanel
            key={terminalKey}
            mode={{ kind: "local" }}
            title={t("localTerminal.title")}
            protocol="Local"
            status={localStatus === "connecting" ? "connecting" : "connected"}
            settings={term}
            detectedShellName={detectedShellName}
            onExit={handleTerminalExit}
          />
        ) : null}
      </div>
    </div>
  );
}
