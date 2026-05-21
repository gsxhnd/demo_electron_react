# 8. 路线图

> 与 [功能地图](03-feature-map.md) 优先级、[产品范围](01-product-scope.md) 里程碑、[协议能力](06-protocol-capabilities.md) 及 [信息架构 §5.6](05-information-architecture.md) 对齐。  
> **里程碑顺序**：SSH/SFTP 核心 → 发布稳定化 → Telnet/串口 → **Docker/K8s（先于 WebDAV）** → WebDAV/S3/FTP → VNC/RDP。

## 阶段总览

| 阶段 | 名称 | 优先级 | 状态 | 依赖 |
|------|------|--------|------|------|
| 0 | 工作台骨架 | P0 | 🚧 进行中 | — |
| 1 | 终端体验统一 | P0 | 📋 计划中 | Phase 0 |
| 2 | SFTP 文件工作区 | P0 | 📋 计划中 | Phase 0、1 |
| 2.5 | SSH 隧道与资源监控 | P1 | 📋 计划中 | Phase 1、2 |
| 3 | 打包发布与稳定化 | — | 📋 计划中 | Phase 0–2 |
| 3.5 | 网络设备与串口 | P1.5 | 📋 计划中 | Phase 1、3 |
| 4 | Docker / Kubernetes | P2 | 🔮 远期 | Phase 3 |
| 5 | 扩展文件协议 | P1（远期） | 🔮 远期 | Phase 2、`RemoteFileProvider` |
| 6 | VNC / RDP 远程桌面 | P2 | 🔮 远期 | Phase 3 |

---

## Phase 0：工作台骨架

**目标**：建立专业工作台 UI 框架，替代单页入口结构；现有 SSH、SFTP、本地终端在新布局中可用。

**范围**（对照 [信息架构 §5.6](05-information-architecture.md) 阶段 1–3）：

| 项 | 说明 | 进度 |
|----|------|------|
| Activity Bar + PrimarySidebar + Panel 三栏 + Status Bar | 三栏 `WorkbenchLayout`（ResizablePanelGroup），位于 `src/renderer/layout/` | ✅ |
| 统一标题栏 | `WorkbenchTitleBar`：macOS traffic-light inset、Win/Linux AppMenubar + WinControls；**尚未拆分成分栏独立表头**（AGENTS.md 目标：`PrimaryPanelHeader` / `MainHeader` / `SecondPanelHeader`） | 🚧 |
| Dashboard / Connections 路由 | 欢迎页能力已迁移为仪表盘与连接管理视图 | ✅ |
| `SessionTabs` + 面板容器 | 通用会话 Tab，支持终端、文件、编辑器等面板类型 | ✅ |
| SecondPanel | 右侧辅助面板，可折叠 | ✅ |
| 设置改为 Dialog | 非路由，由 Activity Bar 齿轮打开 | ✅ |
| 命令面板、主题、i18n | 应用壳能力保持可用 | ✅ |

**验收标准**：

- Activity Bar 可切换 Dashboard、Connections、本地终端、Sessions、Files 等功能域 ✅
- SSH / SFTP / 本地终端在会话工作区可正常打开与切换 ✅
- SecondPanel 可折叠，承载属性/传输/监控等辅助视图（具体 Tab 随后续阶段填充）🚧

**Phase 0 剩余工作**：
- 标题栏拆分为分栏独立表头（`components/shell/`：`PrimaryPanelHeader`、`MainHeader`、`SecondPanelHeader`）
- Win/Linux 窗口控件跟随 SecondPanel 开关在 MainHeader / SecondPanel 间迁移
- 布局组件从 `src/renderer/layout/` 迁移至 `src/renderer/components/shell/`

---

## Phase 1：终端体验统一

**目标**：本地终端与 SSH 终端视觉与交互一致；补齐 Windows 多 Shell 与终端设置。

**范围**（[协议能力 §6.1–6.2](06-protocol-capabilities.md)）：

- 统一 `TerminalPanel`（本地 PTY / SSH Shell 共用 xterm 外壳）
- Windows：`cmd`、`PowerShell`、`WSL` Shell 选择
- 终端设置：字体、字号、光标、滚动缓冲区（写入设置持久化）
- 会话状态：连接中/已连接/断开/失败；错误提示与清理
- SSH：断开重连、基础错误恢复（隧道与监控留 Phase 2.5）

**验收标准**：

- 本地与 SSH 终端视觉一致，设置项生效
- Windows 可选择不同 Shell 类型
- 断开后状态明确，可重新连接或关闭 Tab

---

## Phase 2：SFTP 文件工作区

**目标**：把 SFTP 做到可日常使用的文件工作区；引入 `RemoteFileProvider` 抽象，为后续 FTP/WebDAV/S3 预留接口（本阶段仅实现 SFTP 适配器）。

**范围**（[功能地图 §3.4–3.5](03-feature-map.md)、[协议能力 §6.3–6.4](06-protocol-capabilities.md)）：

- 文件面板：本地 / 远程双栏（窄屏可单栏 + 切换器，见信息架构 §5.9）
- SFTP 树形目录：展开/折叠、虚拟滚动、路径跳转、惰性加载
- 拖拽批量上传/下载；覆盖确认策略
- 传输队列：并发上限、进度、失败原因、取消与重试
- 文件操作：新建文件夹、重命名、删除、属性查看
- 远程文本编辑：独立 Monaco 工作区面板（非嵌入文件列表）
- 远程压缩/解压：`tar` / `zip` / `gzip`（经 SSH exec，见协议能力）
- 大文件：分块读取、防抖保存（编辑器）

**不在本阶段**（移至 Phase 2.5）：SSH 隧道、流量监控、全维度资源仪表盘、SSH–SFTP 会话关联。

**验收标准**：

- 双栏浏览可用，拖拽上传/下载与队列反馈正常
- Monaco 可打开/保存远程文本，语法高亮可用
- 远程压缩/解压对常见归档格式可用
- `RemoteFileProvider` 接口稳定，SFTP 为首个实现；FTP 接入留 Phase 5

---

## Phase 2.5：SSH 隧道与资源监控

**目标**：增强 SSH 连接管理能力；Second Panel 承载隧道与无 Agent 资源监控。

**范围**（[功能地图 §3.2](03-feature-map.md)、[协议能力 §6.1、§6.5](06-protocol-capabilities.md)）：

- 端口转发：本地（`-L`）、远程（`-R`）、SOCKS5 动态（`-D`）
- 隧道 UI：规则一键启停、批量管理、持久化、连接状态指示
- 隧道流量：字节数/包数/速率，实时图表
- 资源监控仪表盘：CPU、内存、磁盘、GPU（NVIDIA 可选）、网络、Top 进程；可配置采集间隔、暂停/恢复
- SSH–SFTP 会话关联：终端 Tab 关联同主机 SFTP，Second Panel 快速切换文件面板
- SSH 认证增强（可与本阶段并行）：SSH Agent、keyboard-interactive；主机指纹信任流程完善

**验收标准**：

- 隧道可配置、启停，流量数据实时更新
- 监控面板展示各维度数据，暂停后不再发起采集
- 从 SSH 终端可一键打开/切换到关联 SFTP 文件视图

---

## Phase 3：打包发布与稳定化

**目标**：跨平台可安装分发；凭据与诊断达到发布质量。

**范围**：

- 凭据安全存储：系统钥匙串（macOS Keychain、Windows Credential Manager、Linux Secret Service）
- 错误诊断：日志导出、连接失败上下文
- 打包验证：macOS（DMG/ZIP）、Windows（Squirrel）、Linux（DEB/RPM）
- 测试：`RemoteFileProvider` 与协议适配层单元测试；核心 UI 路径 E2E（连接、终端、传输、保存）

**验收标准**：

- 三平台可安装运行，升级路径可验证
- 敏感凭据不以明文写入 `config.json`
- 核心路径有自动化测试覆盖

---

## Phase 3.5：网络设备与串口

**目标**：接入 Telnet 与 Serial Port，覆盖网络设备管理与嵌入式调试。

**范围**（[协议能力 §6.10–6.11](06-protocol-capabilities.md)）：

- **Telnet**：RFC 854、IAC 协商；设备命令交互；主机/端口/超时；可选自动登录脚本
- **Serial Port**：`serialport` + electron-rebuild；端口枚举；波特率/数据位/停止位/校验/流控；DTR/RTS；文本/HEX 收发
- 复用 `TerminalPanel`（Telnet）与统一 `SessionTab` 模型
- 连接配置纳入 Connections，与 SSH 并列管理

**验收标准**：

- Telnet 可连接设备并完成命令交互
- 串口可检测、连接，信号控制与文本/HEX 模式可用
- 会话 Tab、状态与断开行为与其他协议一致

---

## Phase 4：Docker / Kubernetes（远期）

**目标**：容器与集群运维能力；**里程碑优先于 WebDAV/S3**（见 [产品范围 §1.2](01-product-scope.md)）。

**范围**（[协议能力 §6.9](06-protocol-capabilities.md)）：

- **Docker**：容器/镜像视图、日志、`exec`、启停（CLI 或 API）
- **Kubernetes**：多集群/上下文、命名空间与 Workload、Pod 日志、端口转发（`kubectl` 工作流为主）
- 复用 Connections、Session Tabs、Second Panel（日志/属性）

**验收标准**：

- 可连接本地或远程 Docker/K8s 上下文并浏览核心资源
- 日志与 exec 在会话工作区内完成，不破坏现有终端模型

---

## Phase 5：扩展文件协议（远期）

**目标**：在 `RemoteFileProvider` 上接入 FTP、WebDAV、S3，复用 Phase 2 文件面板、传输队列与编辑器。

**范围**（[协议能力 §6.3、§6.6–6.7](06-protocol-capabilities.md)）：

- FTP：目录浏览、被动模式、传输与编辑
- WebDAV：`PROPFIND`、`GET`/`PUT`、`MOVE`/`DELETE`、认证变体
- S3 兼容：Bucket + Prefix 目录模拟、对象上传下载与小对象编辑

**验收标准**：

- 三种协议均可浏览、传输，文本编辑走统一 Monaco 面板
- 连接类型在 Connections 与 Status Bar 可区分

---

## Phase 6：VNC / RDP 远程桌面（远期）

**目标**：远程桌面会话，纳入统一连接与会话模型。

**范围**（[协议能力 §6.8](06-protocol-capabilities.md)）：

- VNC/RDP 连接配置与认证
- 远程桌面面板：画布、缩放、输入捕获与释放
- 断开重连、连接状态、全屏（可选）

**验收标准**：

- 可建立远程桌面 Tab，输入输出可用
- 与终端/文件会话并存，互不阻塞

---

## 实施备注

1. **Phase 0 与代码**：`WorkbenchLayout`、`ActivityBar`、`PrimarySidebar`、`SecondPanel`、`SessionTabs` 已落地；本阶段重点是补齐 Sidebar 各域内容、Sessions/Files 与会话面板类型的完整闭环。
2. **避免 Phase 2 膨胀**：文件能力与 SSH 增强分阶段交付，便于评审与发布；2.5 可在 2 的文件双栏 MVP 之后并行启动隧道 UI。
3. **测试策略**：Phase 3 起引入测试；Phase 2 开发期以 `npm run build` / `typecheck` 与手工验收为主（与 [开发规范](07-development-standards.md) 一致）。
4. **文档同步**：每阶段关闭时更新 [功能地图](03-feature-map.md) 状态列与 [产品范围 §1.6](01-product-scope.md) 当前状态。
