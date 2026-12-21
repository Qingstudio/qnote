<p align="center"><img src="docs/images/mac-intro/05-split-panes.png" width="880" alt="QNote 工作台：左右分栏、五色提示块与大纲思维导图"></p>

# QNote（轻记）

[English](README.md) · **简体中文**

> **流畅 · 简约 · 克制 · 轻便** —— 本地优先的学习型笔记工作台：**写、读、问、背、回顾**，都收在同一个文件夹里。支持 **macOS（Apple Silicon）** 与 **Android**。
>
> 当前版本：**v0.1.18** · [更新日志](CHANGELOG.md) · [路线图](ROADMAP.md)

所有笔记以结构化 `.qn`（或 `.md`）明文/加密文件保存在你自己的本地文件夹中，不绑定任何官方账号；通过 **WebDAV（内置坚果云防限流预设）/ S3 / CalDAV** 在电脑与手机之间安全互通。

---

## 本地优先，永不锁定

- **本地目录即笔记库**：笔记保存在你指定的文件夹中，完全离线可用。
- **零账号绑定**：不经过官方云中转，数据与同步通道完全由你掌控。
- **轻量原生内核**：基于 **Rust + Tauri 2 + React + TipTap** 构建，包体小巧、启动迅速、长文编辑流畅不卡顿。

## 核心能力一览

| ✍️ 流畅结构化写作 | 🧠 深度学习与复习闭环 | 📱 双端无缝协同 |
| --- | --- | --- |
| TipTap 块级编辑器，内置 11 套排版风格、12 套精选字体、自适应表格、KaTeX 公式、Mermaid 图表、Markdown 代码块实时渲染、章节折叠与一键纯规则整理。 | 支持「剪摘成文」左右分栏、三档语义高亮与划线、**大纲 ↔ 思维导图** 双向同步、专用 **问答背诵模式** 与记忆胶带遮罩。 | 原生 **macOS**（Apple Silicon）与 **Android** 客户端，共用本地文件格式与 WebDAV / CalDAV 同步。 |

## 界面预览

<p align="center"><img src="docs/images/mac-intro/14-outline-mindmap-right.png" width="880" alt="QNote 大纲笔记与思维导图双向同步"></p>

**大纲笔记 ↔ 思维导图双向同步**：任意大纲列表可一键切换为思维导图，节点编辑与折叠状态实时同步回正文。

<p align="center"><img src="docs/images/mac-intro/16-qa-recitation.png" width="880" alt="QNote 问答背诵模式"></p>

**问答背诵模式**：将阅读笔记沉淀为问答卡片，支持全文/对照/仅看高亮复习与快捷键翻卡自测。

<p align="center"><img src="docs/images/mac-intro/18-suiji.png" width="880" alt="QNote 闪念时间轴"></p>

**闪念（Suiji）**：垂直时间轴快速记录灵感与「碎碎念」，支持 `#标签` 着色、待办勾选与 8 套风格分享图导出。

## 功能矩阵

| 模块 | 核心特性 |
| --- | --- |
| **写作与排版** | 块级所见即所得、标题按章节折叠、表格自动列宽、代码块高亮 / Mermaid / Markdown 实时渲染、KaTeX 公式、五色提示块、密钥加密折叠块、标签页与步骤条 |
| **阅读与剪摘** | 100% 全宽 PDF 原生阅读（支持高亮/划线与右侧分栏笔记）、离线 HTML 安全预览、「剪摘成文」双栏工作流 |
| **复习与整理** | 问答块、统一复习中心、H1~H4 卡片背诵舞台、试题块与全库错题本、记忆胶带遮罩、16 项确定性 **一键文档整理** |
| **任务与目标** | **今天**（按星期重复习惯 + 今日待办）、**目标**（数值进度、自定义等分阶段、3 层年度/季度树、条件解锁奖励）、**全部**（`按任务` / `按笔记` 分段进度卡片） |
| **同步与平台** | macOS（Apple Silicon `arm64` DMG）与 Android（`arm64-v8a` APK）；WebDAV / S3 存储 / CalDAV 日历同步；本地历史对比与整库 Markdown 导出 |
| **入口与交付** | **命令面板（⌘⇧P）**统一检索视图、设置与编辑器动作；导出单文件 HTML、**Word（.docx）**、**PDF（封面 + 目录）**，并支持复制为带样式富文本 |

## 下载安装

macOS 与 Android 正式安装包统一发布在 **[GitHub Releases](https://github.com/Qingstudio/qnote/releases)**。macOS 安装包为 ad-hoc 签名且未公证；首次打开如被 Gatekeeper 拦截，请到「系统设置 → 隐私与安全性」中放行。

## 文档与反馈

- **[使用指南](docs/使用指南.md)** · **[Mac 端产品介绍](docs/Mac端产品介绍.md)**
- **[更新日志](CHANGELOG.md)** · **[路线图](ROADMAP.md)** · **[边界与原则](docs/边界与原则.md)**
- **[参与反馈](CONTRIBUTING.md)** · **[开源组件致谢](THIRD-PARTY-NOTICES.md)**
