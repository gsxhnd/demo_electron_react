import { NavLink, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Folder, Search, Server, TerminalSquare } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "@renderer/store";
import { Button } from "@renderer/components/ui/button";
import { useSshConnect } from "@renderer/hooks/connection/useSshConnect";
import { PasswordPromptDialog } from "@renderer/components/connections/PasswordPromptDialog";
import styles from "./PrimarySidebar.module.scss";

function getSection(pathname: string) {
  if (pathname.startsWith("/connections")) return "connections";
  if (
    pathname.startsWith("/session") ||
    pathname.startsWith("/sessions") ||
    pathname.startsWith("/local-terminal")
  )
    return "sessions";
  if (pathname.startsWith("/files")) return "files";
  return "dashboard";
}

export function PrimarySidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { sessions, settings } = useAppStore(
    useShallow((s) => ({ sessions: s.sessions, settings: s.settings })),
  );
  const { connectSaved, connecting, promptHost, submitPromptPassword, cancelPrompt } = useSshConnect();
  const section = getSection(location.pathname);
  const hosts = settings?.hosts ?? [];

  const linkClass = (active: boolean) =>
    active ? styles.linkActive : styles.link;

  const renderHeader = () => {
    const meta = {
      dashboard: [t("workbench.dashboard"), t("welcome.subtitle")],
      connections: [t("workbench.connections"), t("workbench.connectionsHint")],
      sessions: [t("workbench.sessions"), t("workbench.sessionsHint")],
      files: [t("workbench.files"), t("workbench.filesHint")],
    }[section];

    return (
      <header className={styles.header}>
        <div className={styles.title}>{meta[0]}</div>
        <div className={styles.subtitle}>{meta[1]}</div>
      </header>
    );
  };

  const renderSearch = () => (
    <label className={styles.search}>
      <Search size={14} />
      <input placeholder={t("ui.search")} />
    </label>
  );

  const renderDashboard = () => (
    <div className={styles.group}>
      <div className={styles.groupTitle}>{t("welcome.quickConnect")}</div>
      <Button
        variant="ghost"
        size="sm"
        className={styles.action}
        onClick={() => navigate("/local-terminal")}
      >
        <TerminalSquare size={14} />
        {t("welcome.localTerminal")}
      </Button>
    </div>
  );

  const renderConnections = () => (
    <>
      {renderSearch()}
      <div className={styles.group}>
        <div className={styles.groupTitle}>{t("welcome.savedHosts")}</div>
        {hosts.length === 0 ? (
          <div className={styles.empty}>
            {t("workbench.noSavedConnections")}
          </div>
        ) : (
          hosts.map((host) => (
            <Button
              key={host.id}
              variant="ghost"
              size="sm"
              className={styles.action}
              disabled={connecting}
              onClick={() => {
                void connectSaved(host);
              }}
            >
              <Server size={14} />
              <span className={styles.truncate}>{host.label}</span>
            </Button>
          ))
        )}
      </div>
    </>
  );

  const renderSessions = () => (
    <div className={styles.group}>
      <div className={styles.groupTitle}>{t("workbench.sessions")}</div>
      <NavLink
        to="/local-terminal"
        className={({ isActive }) => linkClass(isActive)}
      >
        <TerminalSquare size={14} />
        {t("nav.localShell")}
        <span
          className={styles.statusDot}
          data-status="connected"
          title="connected"
        />
      </NavLink>
      {sessions.length === 0 ? (
        <div className={styles.empty}>{t("workbench.noActiveSessions")}</div>
      ) : (
        sessions.map((session) => (
          <NavLink
            key={`session-${session.connectionId}`}
            to={`/session/${session.connectionId}`}
            className={({ isActive }) => linkClass(isActive)}
          >
            <Server size={14} />
            <span className={styles.truncate}>{session.hostLabel}</span>
            <span
              className={styles.statusDot}
              data-status={session.status}
              title={session.status}
            />
          </NavLink>
        ))
      )}
    </div>
  );

  const renderFiles = () => (
    <div className={styles.group}>
      <div className={styles.groupTitle}>{t("workbench.remoteFiles")}</div>
      {sessions.length === 0 ? (
        <div className={styles.empty}>{t("workbench.noRemoteFiles")}</div>
      ) : (
        sessions.map((session) => (
          <NavLink
            key={`files-${session.connectionId}`}
            to={`/session/${session.connectionId}`}
            className={({ isActive }) => linkClass(isActive)}
          >
            <Folder size={14} />
            <span className={styles.truncate}>{session.hostLabel}</span>
          </NavLink>
        ))
      )}
    </div>
  );

  return (
    <aside className={styles.sidebar} aria-label="Primary Sidebar">
      {renderHeader()}
      {section === "dashboard" && renderDashboard()}
      {section === "connections" && renderConnections()}
      {section === "sessions" && renderSessions()}
      {section === "files" && renderFiles()}
      <PasswordPromptDialog
        open={!!promptHost}
        hostLabel={promptHost?.label ?? ""}
        onCancel={cancelPrompt}
        onSubmit={(password) => void submitPromptPassword(password)}
      />
    </aside>
  );
}
