/**
 * Preload API聚合器 - 将所有功能模块API合并为统一接口
 * Preload API Aggregator - Combines all functional module APIs into unified interface
 */

import { settingsApi } from "./settings";
import { hostsApi } from "./hosts";
import { windowApi } from "./window";
import { dialogsApi } from "./dialogs";
import { ptyApi } from "./pty";
import { sshApi } from "./ssh";
import { knownHostsApi } from "./known-hosts";
import { sftpApi } from "./sftp";
import { localFilesApi } from "./local-files";
import { logApi } from "./log";

/**
 * 合并所有API模块为分层的api对象
 * Merges all API modules into hierarchical api object with namespace organization
 */
export const api = {
  settings: {
    get: settingsApi.getSettings,
    set: settingsApi.setSettings,
    getThemes: settingsApi.getThemes,
  },

  hosts: {
    add: hostsApi.add,
    update: hostsApi.update,
    remove: hostsApi.remove,
    reorder: hostsApi.reorder,
  },

  window: {
    minimize: windowApi.minimize,
    maximize: windowApi.maximize,
    close: windowApi.close,
    isMaximized: windowApi.isMaximized,
    onMaximizedChange: windowApi.onMaximizedChange,
    platform: windowApi.platform,
  },

  dialogs: {
    openDirectory: dialogsApi.openDirectory,
    openFile: dialogsApi.openFile,
    saveFile: dialogsApi.saveFile,
  },

  pty: {
    detectShell: ptyApi.detectShell,
    create: ptyApi.create,
    write: ptyApi.write,
    resize: ptyApi.resize,
    kill: ptyApi.kill,
    onData: ptyApi.onData,
    onExit: ptyApi.onExit,
  },

  ssh: {
    connect: sshApi.connect,
    disconnect: sshApi.disconnect,
    shellStart: sshApi.shellStart,
    shellWrite: sshApi.shellWrite,
    shellResize: sshApi.shellResize,
    onData: sshApi.onData,
    onShellExit: sshApi.onShellExit,
    onConnectionClosed: sshApi.onConnectionClosed,
  },

  knownHosts: {
    list: knownHostsApi.list,
    remove: knownHostsApi.remove,
    clear: knownHostsApi.clear,
  },

  sftp: {
    readdir: sftpApi.readdir,
    readFileText: sftpApi.readFileText,
    writeFileText: sftpApi.writeFileText,
    mkdir: sftpApi.mkdir,
    rmdir: sftpApi.rmdir,
    rename: sftpApi.rename,
    stat: sftpApi.stat,
    unlink: sftpApi.unlink,
    uploadFromLocal: sftpApi.uploadFromLocal,
    downloadToLocal: sftpApi.downloadToLocal,
    exists: sftpApi.exists,
    onTransferProgress: sftpApi.onTransferProgress,
  },

  local: {
    readdir: localFilesApi.readdir,
    stat: localFilesApi.stat,
    mkdir: localFilesApi.mkdir,
    rmdir: localFilesApi.rmdir,
    unlink: localFilesApi.unlink,
    rename: localFilesApi.rename,
  },

  log: {
    write: logApi.logWrite,
  },
};

/**
 * 导出分类API供细粒度导入
 * Export categorized APIs for fine-grained imports
 */
export {
  settingsApi,
  hostsApi,
  windowApi,
  dialogsApi,
  ptyApi,
  sshApi,
  knownHostsApi,
  sftpApi,
  localFilesApi,
  logApi,
};
