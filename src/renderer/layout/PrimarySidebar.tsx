import { useCallback, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Copy,
  Folder,
  GripVertical,
  Pencil,
  Plus,
  Search,
  Server,
  TerminalSquare,
  Trash2,
  Zap,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import type { DragEndEvent } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { useAppStore } from "@renderer/store";
import { Button } from "@renderer/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@renderer/components/ui/context-menu";
import { useSshConnect } from "@renderer/hooks/connection/useSshConnect";
import { PasswordPromptDialog } from "@renderer/components/connections/PasswordPromptDialog";
import type { HostProfile } from "@shared/types";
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

/** Single sortable host item shown in the connection sidebar. */
function SortableHostItem({
  host,
  index,
  onConnect,
  onEdit,
  onDuplicate,
  onRemove,
}: {
  host: HostProfile;
  index: number;
  onConnect: (host: HostProfile) => void;
  onEdit: (host: HostProfile) => void;
  onDuplicate: (host: HostProfile) => void;
  onRemove: (host: HostProfile) => void;
}) {
  const { t } = useTranslation();
  const { ref, handleRef, isDragSource } = useSortable({
    id: host.id,
    index,
    data: host,
  });

  return (
    <div
      ref={ref}
      className={`${styles.sortableItem} ${isDragSource ? styles.dragging : ""}`}
    >
      <button
        ref={handleRef}
        className={styles.dragHandle}
        aria-label={t("workbench.dragToReorder")}
        tabIndex={-1}
      >
        <GripVertical size={12} />
      </button>
      <ContextMenu>
        <ContextMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className={styles.action}
              onClick={() => onConnect(host)}
            >
              <Server size={14} />
              <span className={styles.truncate}>{host.label}</span>
            </Button>
          }
        />
        <ContextMenuContent className="w-48">
          <ContextMenuItem onClick={() => onConnect(host)}>
            <Zap size={14} />
            {t("settings.connectToHost")}
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => onEdit(host)}>
            <Pencil size={14} />
            {t("settings.editHost")}
          </ContextMenuItem>
          <ContextMenuItem onClick={() => onDuplicate(host)}>
            <Copy size={14} />
            {t("settings.duplicateHost")}
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onClick={() => onRemove(host)}>
            <Trash2 size={14} />
            {t("settings.remove")}
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

export function PrimarySidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { sessions, settings, loadSettings, setAddHostOpen, addToast } =
    useAppStore(
      useShallow((s) => ({
        sessions: s.sessions,
        settings: s.settings,
        loadSettings: s.loadSettings,
        setAddHostOpen: s.setAddHostOpen,
        addToast: s.addToast,
      })),
    );
  const {
    connectSaved,
    connecting,
    promptHost,
    submitPromptPassword,
    cancelPrompt,
  } = useSshConnect();
  const section = getSection(location.pathname);
  const hosts = settings?.hosts ?? [];

  // --- local ordered hosts for drag-and-drop (sync from settings) ---
  const [orderedHosts, setOrderedHosts] = useState<HostProfile[]>(hosts);
  const hostsKeyRef = useRef(hosts.map((h) => h.id).join(","));
  // Sync when hosts change externally (e.g. add/remove from another view)
  if (hosts.map((h) => h.id).join(",") !== hostsKeyRef.current) {
    hostsKeyRef.current = hosts.map((h) => h.id).join(",");
    // Only update if the identity changed; useState will be stable otherwise
    setOrderedHosts(hosts);
  }

  const linkClass = (active: boolean) =>
    active ? styles.linkActive : styles.link;

  // --- Host actions ---
  const handleConnect = useCallback(
    (host: HostProfile) => {
      void connectSaved(host);
    },
    [connectSaved],
  );

  const handleEdit = useCallback(
    (_host: HostProfile) => {
      // For now, open the AddHostDialog — future: pre-fill with host data
      setAddHostOpen(true);
    },
    [setAddHostOpen],
  );

  const handleDuplicate = useCallback(
    async (host: HostProfile) => {
      const { id, ...rest } = host;
      await window.api.hosts.add({
        ...rest,
        label: `${host.label} (copy)`,
      });
      await loadSettings();
      addToast(t("settings.hostSaved"), "success");
    },
    [loadSettings, addToast, t],
  );

  const handleRemove = useCallback(
    async (host: HostProfile) => {
      await window.api.hosts.remove(host.id);
      await loadSettings();
      addToast(t("settings.hostRemoved"), "info");
    },
    [loadSettings, addToast, t],
  );

  // --- Drag-and-drop reorder handler ---
  const orderedHostsRef = useRef(orderedHosts);
  orderedHostsRef.current = orderedHosts;

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const sourceId = event.operation.source?.id;
      const targetId = event.operation.target?.id;

      if (!sourceId || sourceId === targetId) return;

      const prev = orderedHostsRef.current;
      const oldIndex = prev.findIndex((h) => h.id === sourceId);
      let newIndex = targetId
        ? prev.findIndex((h) => h.id === targetId)
        : prev.length - 1;

      if (oldIndex === -1) return;
      if (newIndex === -1) newIndex = prev.length - 1;

      const reordered = [...prev];
      const [moved] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, moved);

      setOrderedHosts(reordered);

      try {
        await window.api.hosts.reorder(reordered.map((h) => h.id));
        await loadSettings();
      } catch {
        addToast(t("settings.hostReorderFailed"), "error");
      }
    },
    [loadSettings, addToast, t],
  );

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
        <div className={styles.groupHeader}>
          <div className={styles.groupTitle}>{t("welcome.savedHosts")}</div>
          <Button
            variant="ghost"
            size="icon-sm"
            className={styles.addBtn}
            aria-label={t("settings.addHostSidebar")}
            title={t("settings.addHostSidebar")}
            onClick={() => setAddHostOpen(true)}
          >
            <Plus size={15} />
          </Button>
        </div>
        {orderedHosts.length === 0 ? (
          <div className={styles.empty}>
            {t("workbench.noSavedConnections")}
          </div>
        ) : (
          <DragDropProvider onDragEnd={handleDragEnd}>
            {orderedHosts.map((host, index) => (
              <SortableHostItem
                key={host.id}
                host={host}
                index={index}
                onConnect={handleConnect}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onRemove={handleRemove}
              />
            ))}
            <DragOverlay className={styles.dragOverlay}>
              {(source) => {
                const host = source?.data as HostProfile | undefined;
                if (!host) return null;
                return (
                  <div className={styles.dragOverlayItem}>
                    <Server size={14} />
                    <span className={styles.truncate}>{host.label}</span>
                  </div>
                );
              }}
            </DragOverlay>
          </DragDropProvider>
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
