<p align="center">
  <img src="./apps/desktop/build/icon.png" alt="UX Nova" width="120" />
</p>

<h1 align="center">UX Nova</h1>

<p align="center">
  <strong>An open-source AI-native vector design tool with built-in AI multi-agent orchestration, MCP server, and code generation.</strong><br />
  <sub>Based on OpenPencil by ZSeven-W.</sub>
</p>

<br />

## Quick Start

```bash
# Install dependencies
bun install

# Start dev server at http://localhost:3000
bun --bun run dev
```

Or run as a desktop app:

```bash
bun run electron:dev
```

> **Prerequisites:** [Bun](https://bun.sh/) >= 1.0 and [Node.js](https://nodejs.org/) >= 18

## Features

- **Prompt to Canvas** — describe any UI in natural language, watch it appear on the infinite canvas in real-time
- **Concurrent Agent Teams** — orchestrator decomposes complex pages into spatial sub-tasks for parallel AI generation
- **Multi-Model Intelligence** — automatically adapts to each model's capabilities (Claude, GPT-4o, Gemini, and more)
- **MCP Server** — one-click install into Claude Code, Codex, Gemini, OpenCode, Kiro, or Copilot CLIs
- **Design-as-Code** — `.op` files are JSON, human-readable, Git-friendly, diffable
- **Multi-Platform Code Export** — React + Tailwind, HTML + CSS, Vue, Svelte, Flutter, SwiftUI, Jetpack Compose, React Native
- **Runs Everywhere** — web app + native desktop on macOS, Windows, and Linux via Electron
- **CLI (`op`)** — control the design tool from your terminal

## Tech Stack

| | |
| --- | --- |
| **Frontend** | React 19, TanStack Start, Tailwind CSS v4, shadcn/ui |
| **Canvas** | CanvasKit/Skia (WASM, GPU-accelerated) |
| **State** | Zustand v5 |
| **Server** | Nitro |
| **Desktop** | Electron 35 |
| **AI** | Anthropic SDK, Claude Agent SDK, OpenCode SDK, Copilot SDK |
| **Runtime** | Bun, Vite 7 |
| **File format** | `.op` — JSON-based, human-readable, Git-friendly |

## Contributing

Contributions are welcome! See [CLAUDE.md](./CLAUDE.md) for architecture details and code style.

## License

[MIT](./LICENSE) — Based on OpenPencil by ZSeven-W
