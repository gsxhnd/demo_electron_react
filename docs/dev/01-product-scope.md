# 1. 产品范围

## 1.1 产品定位

**Puck** 是面向开发者、运维人员和技术团队的**跨平台远程工作台**。它将远程连接、终端模拟、文件传输、远程编辑、资源监控和对象存储组织在同一个桌面应用中，减少在多个工具之间切换的成本。

使用 Electron、React 和 TypeScript 构建，支持 macOS、Windows 和 Linux。

## 1.2 核心功能域

| 功能域 | 范围 |
|--------|------|
| SSH 远程 | 主机管理、连接认证、远程 Shell、端口转发（本地/远程/SOCKS5）、隧道一键启停、实时流量监控、SFTP 会话关联 |
| 本地终端 | 本机 Shell 会话；Windows 支持 `cmd`、`PowerShell`、`WSL` |
| FTP/SFTP | 可视化树形目录、拖拽批量上传下载、远程文件在线编辑、远程压缩解压、传输队列 |
| 远程编辑 | 文本文件远程打开、编辑、保存（Monaco Editor）、语法高亮 |
| 资源监控 | Second Panel 全维度仪表盘（CPU/内存/磁盘/GPU/网络/进程），无需安装 Agent |
| Telnet | 通过 Telnet 协议管理交换机、路由器等网络设备，终端式命令交互 |
| Serial Port | 串口设备连接与调试，自动检测可用端口、参数配置、信号控制、文本/HEX 收发 |
| WebDAV/S3 | 远程存储浏览、上传下载、对象操作（远期） |
| VNC/RDP | 远程桌面连接、会话切换、输入捕获（远期） |
| Docker/K8s | 容器/镜像管理、集群浏览、Pod 日志（远期） |

## 1.3 目标用户

- 需要通过 SSH/SFTP 管理服务器与远程文件的开发者与运维人员
- 希望在同一应用中完成终端、文件传输、远程编辑的技术团队
- 通过 Telnet 管理交换机、路由器等网络设备的网络工程师
- 需要串口调试的嵌入式/硬件开发者
- 后续需要接入 WebDAV/S3 存储、VNC/RDP 桌面、Docker/K8s 运维的用户

## 1.4 产品边界

- Puck 是桌面客户端，不作为服务端网关或多人协作平台
- 凭据、密钥和连接历史默认本地保存，后续可接入系统钥匙串
- 所有协议能力必须经过 preload 白名单 API 暴露，渲染进程不直接访问 Node.js 系统能力
- 文件传输以用户可见、可确认为原则，避免默认自动覆盖

## 1.5 目标平台

| 平台 | 要求 |
|------|------|
| macOS | 原生标题栏安全区、默认 shell、DMG/ZIP 分发 |
| Windows | 支持 `cmd`、`PowerShell`、`WSL` 终端类型；Squirrel 安装器 |
| Linux | 常见 shell、DEB/RPM 打包、文件系统权限差异处理 |

## 1.6 当前状态

项目已具备：

- Electron 三进程结构、React 渲染进程、Zustand 状态管理（5 个 domain slice）
- 三栏工作台骨架：`WorkbenchLayout`（`src/renderer/layout/`）含 ActivityBar、PrimarySidebar、SessionTabs、SecondPanel、StatusBar、统一标题栏 — 但标题栏为单一条形而非 AGENTS.md 描述的分栏独立表头
- 自定义标题栏（macOS traffic-light inset / Win&Linux AppMenubar + 窗口控制按钮）
- 设置持久化（`userData/config.json` + `.bak` 备份）、主题系统、国际化（中/英）
- Toast 通知（sonner）、命令面板（cmdk）、Settings 作为 Dialog 模态框
- HashRouter 路由：Dashboard、Connections、本地终端、Sessions、Files 五个视图
- 本地终端 PTY（node-pty）、SSH 连接与远程 Shell（ssh2）、SFTP 文件浏览
- 远程文本编辑（Monaco Editor，经 SFTP 读写）

当前阶段以**标题栏重构为分栏独立表头**和**终端体验统一**为优先推进方向。
