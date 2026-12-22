<p align="center"><img src="docs/images/mac-intro/05-split-panes.png" width="880" alt="QNote workspace: split panes, callout blocks, and outline-to-mindmap sync"></p>

# QNote

**English** · [简体中文](README.zh-CN.md)

> **Fluid · Minimal · Restrained · Lightweight** — A local-first learning & writing workspace where **Write, Read, Ask, Recite, and Review** live in one folder. Built for **macOS (Apple Silicon)** and **Android**.
>
> Latest release: **v0.1.19** · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)

All notes stay in your own folder as plain `.qn` or `.md` files—no mandatory account, no cloud lock-in. Sync securely between desktop and mobile via **WebDAV (with built-in Jianguoyun rate-limit protection)**, **S3**, or **CalDAV**.

---

## Plain files, never locked in

- **Local-First**: Your notes live directly in a local directory of your choice and work completely offline.
- **No account required**: Nothing is relayed through an official server; you own your files and sync endpoints.
- **Fast native runtime**: Built with **Rust + Tauri 2 + React + TipTap**—lightweight installer, instant launch, and snappy editing on large workspaces.

## Three pillars, done properly

| ✍️ Fluid Writing | 🧠 Deep Learning Loop | 📱 Cross-Platform |
| --- | --- | --- |
| Block-level TipTap editor with 11 built-in typography styles, 12 curated fonts, four content widths, tables, KaTeX math, Mermaid diagrams, Markdown code-block preview, section folding, and one-click rule-based document polish. | **Study Center** with a local spaced-repetition daily review queue, H1–H4 card recitation (step reveal, inline editing, context peek), exam workbench, full-library mistake book and margin flashcards — plus 3-level semantic highlights & **Outline ↔ Mind Map** two-way sync. | Native **macOS** (Apple Silicon, with menu-bar quick panel & background residency) and **Android** apps sharing local-first storage, the study workbench and WebDAV/S3/CalDAV sync. |

## See it in action

<p align="center"><img src="docs/images/mac-intro/14-outline-mindmap-right.png" width="880" alt="QNote Outline to Live Mind Map two-way sync"></p>

**Outline ↔ Live Mind Map**: Any outline list switches to a canvas mind map in one click—node edits and fold states sync straight back to the document.

<p align="center"><img src="docs/images/mac-intro/16-qa-recitation.png" width="880" alt="QNote Q&A Recitation Mode"></p>

**Q&A Recitation**: Turn reading notes into active recall cards with side-by-side comparison, highlight-only masking, and keyboard-driven review.

<p align="center"><img src="docs/images/mac-intro/18-suiji.png" width="880" alt="QNote Suiji fleeting notes timeline"></p>

**Suiji (Fleeting Notes)**: Capture quick thoughts on a vertical timeline with `#tags`, inline tasks, and 8 shareable card/long-image themes.

## Features

| Category | Capabilities |
| --- | --- |
| **Writing** | WYSIWYG block editor; four content widths; headings with section folding; tables with auto-fit columns; code blocks with syntax highlighting, Mermaid diagrams & live Markdown preview; KaTeX math; 5-color callouts; toggle & secret-encrypted blocks; tab groups, dual columns & step timelines |
| **Typography** | 11 built-in reading/writing/technical/publishing styles + 12 curated fonts (incl. LXGW WenKai, Inter, Noto Serif, JetBrains Mono) + 10 app themes |
| **Reading & Clipping** | Native 100%-width PDF reader with highlights & split-pane notes; isolated offline HTML preview; **Clip-to-Article** split workspace |
| **Learning & Review** | **Study Center** with a spaced-repetition daily review queue (SM-2 style), H1–H4 card recitation (step-by-step reveal, in-place editing, context peek), margin flashcards (`⌘⇧K`), exam workbench (single / multiple / short answer, timed mode, open-book split, paper tags, targeted paper builder, batch & ZIP import), full-library mistake book, Memory Tape masking, and 16-rule deterministic **One-Click Document Polish** |
| **Tasks & Goals** | **Today** (weekday repeat habits + Top 3 focus & today's note), **Goals** (numeric tracking, equal-stage splitting, 3-level annual/quarterly tree, unlockable rewards), **All** (`By Task` / `By Note` segmented progress cards) |
| **Sync & Platforms** | macOS (Apple Silicon `arm64` DMG, menu-bar quick panel & background residency) & Android (`arm64-v8a` APK); WebDAV, S3-compatible storage, CalDAV calendar sync; local file history & one-click Markdown export |
| **Entry & Delivery** | **Command palette (⌘⇧P)** for views, settings and editor actions; PiP floating note windows; export to standalone HTML, **Word (.docx)** and **PDF with cover + TOC**; rich-text copy |

## Downloads

Pre-built installers for **macOS (Apple Silicon)** and **Android** are published on **[GitHub Releases](https://github.com/Qingstudio/qnote/releases)**. macOS builds are ad-hoc signed and not notarized; on first launch, allow QNote in **System Settings → Privacy & Security** if Gatekeeper blocks it.

## Documentation & Feedback

- **[User Guide (简体中文)](docs/使用指南.md)** · **[Mac Product Tour (简体中文)](docs/Mac端产品介绍.md)**
- **[Changelog](CHANGELOG.md)** · **[Roadmap](ROADMAP.md)** · **[Principles & Boundaries](docs/边界与原则.md)**
- **[Contributing & Feedback](CONTRIBUTING.md)** · **[Third-Party Notices](THIRD-PARTY-NOTICES.md)**
