# 🃏 UNO Arena · Indie Edition (Online Multiplayer & AI Card Game)

> **Fast-paced tactical card arena for 2–8 players** — featuring real-time Socket.IO multiplayer, strategic AI bots for instant solo play, customizable house rules (`+2/+4 Stacking`, `Jump-In`, `Draw to Match`), procedural WebAudio SFX/BGM, Canvas particle VFX, and a zero-backend standalone build for **itch.io / GitHub Pages**.

[English](#features) | [简体中文](#简体中文说明)

---

## ✨ Features

- **⚡ Instant Solo Arena & Smart AI Bots**: Jump straight into a 1v1, 4-player, or 6-player match with heuristic AI bots that evaluate color distribution, snipe low-hand opponents, challenge suspicious `Wild +4` plays, and react with live emojis.
- **🌐 Real-Time Multiplayer (2–8 Players)**: Authoritative Node.js + Socket.IO server with 4-letter room codes, one-click invite links (`?room=CODE`), human + AI mixed lobbies, and seamless disconnect auto-pilot & reconnection.
- **🔥 Popular House Rules**:
  - **Stack `+2 / +4`**: Deflect incoming `+2` or `+4` penalties onto the next player to build massive cumulative draw bombs.
  - **Jump-In**: Hold an exact twin card (matching both color and number/symbol)? Play it out of turn to seize momentum!
  - **Draw to Match**: Keep drawing until a playable card appears.
  - **Turn Timer**: Configurable countdown bar (`Off / 15s / 25s / 40s`) to prevent stalled lobbies.
- **🎨 Indie Game Feel & Visual Polish**:
  - Dynamic ambient lighting & orbiting direction energy ring that shifts with the active card color.
  - Natural **fan-arc hand layout** with tactile vector SVG cards and jump-in neon highlights.
  - Full-screen **Canvas 2D particle bursts**, arcade callout banners, screen shake on heavy penalties, post-match confetti & **MVP Awards** (*Top Striker*, *Card Master*, *Card Collector*).
- **🎵 Zero-Asset Procedural Audio & Bilingual TTS**: Synthesized WebAudio card snaps, marimba turn cues, optional Lo-Fi generative chord BGM, and English/Chinese voice announcements (`EN / 中文` instant toggle).
- **📦 Dual-Runtime Architecture**: Shared UMD rule & AI engine (`public/game.js`) runs identically on the Node.js server and inside an in-browser `LocalSandbox`—enabling pure static HTML5 hosting on **itch.io** or **GitHub Pages** with zero server setup.

---

## 🚀 Quick Start

```bash
npm install
npm start          # Full multiplayer + AI server at http://localhost:3000
```

### Testing & Packaging for itch.io / Static Hosting

```bash
npm test           # Engine invariant suite (hundreds of simulated matches across rules & AI)
npm run e2e        # End-to-end Socket.IO multiplayer + AI integration test
npm run build:itch # Builds standalone HTML5 bundle -> dist-itch/ & uno-arena-itch.zip
```

Upload `uno-arena-itch.zip` directly to **itch.io** (*Kind of project: HTML*, check *This file will be played in the browser*) or deploy `dist-itch/` to **GitHub Pages / Netlify / Vercel** for instant serverless browser play. For full real-time multiplayer, deploy the repository to **Render / Railway / Fly.io** (`node server.js`).

---

## 🗂️ Architecture

```text
uno-online/
├── public/
│   ├── game.js          # Isomorphic UMD rule engine, house rules & heuristic AI bot brain
│   ├── index.html       # Responsive UI shell & modals
│   ├── style.css        # Glassmorphism UI, vector card art, fan-arc layout & animations
│   └── client.js        # Canvas particle VFX, procedural WebAudio/BGM, i18n & LocalSandbox
├── server.js            # Express + Socket.IO authoritative multiplayer room & timer manager
├── game.js              # CommonJS entry re-exporting public/game.js
├── scripts/
│   └── build-itch.js    # Standalone HTML5 static bundler for itch.io / GitHub Pages
├── test.js              # Property-based invariant tests (108-card conservation, stacking, AI)
└── e2e.js               # Automated multi-client + AI Socket.IO integration test
```

## 🛣️ Indie Dev Roadmap

- [ ] **WebGL / Custom GLSL Card Shaders**: Foil, holographic, and chromatic aberration shaders for special Wild & Action cards.
- [ ] **Ranked Matchmaking & ELO Leaderboards**: Persistent seasonal rankings and replay telemetry.
- [ ] **Expanded Localization**: Japanese (`ja`), Spanish (`es`), Portuguese (`pt-BR`), and Korean (`ko`) packs.
- [ ] **Custom Rule Modifiers**: `7-0 Hand Swap`, `Targeted Draw`, and tournament draft modes.

---

<h2 id="简体中文说明">🇨🇳 简体中文说明</h2>

经典与爽快街机房规兼具的 **UNO Arena 独立臻享版**。支持 2–8 人实时房间码联机、智能 AI 机器人一键单人秒开、自定义房规、Canvas 粒子动效与纯前端静态打包。

### 核心亮点

- **⚡ 单人极速开局 & 智能 AI 陪玩**：无需凑齐真人，首页一键与 1~5 名具备记牌选色、低手牌狙击、+4 质疑与抓 UNO 能力的 AI 对战；联机大厅也支持真人 + AI 混战。
- **🔥 高人气房规自由开关**：支持 **`+2/+4` 叠加炸弹**、**`⚡ 同牌抢出 (Jump-In)`**、**`🎯 摸到能出为止`** 与 **回合倒计时条**。
- **🎨 独立游戏级视听反馈**：随牌色流转的动态环境光与旋转方向能量环、真实扑克扇形手牌、出牌星火粒子与震屏反馈、赛后礼花与趣味 MVP 战绩颁奖（火力狂魔 / 出牌大师 / 摸牌慈善家）、快捷表情气泡互动。
- **🌐 中英双语无缝切换 + 程序化 BGM/音效**：自动识别浏览器语言（支持一键切换 `EN / 中文` 与双语语音报牌），纯 WebAudio 合成音效与轻电子和弦背景音乐，保留经典 `~` 老板键伪装彩蛋。
- **📦 全栈联机 + 纯静态双模运行**：前后端同源共享 `public/game.js`，既可 `npm start` 部署多人联机服务器，也可执行 `npm run build:itch` 一键生成 `uno-arena-itch.zip` 直接上传至 **itch.io** 或 **GitHub Pages** 在线畅玩。

## License

MIT
