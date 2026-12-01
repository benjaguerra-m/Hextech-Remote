# Hextech Remote

A lightweight, mobile-first **League of Legends** companion app powered by the local **LCU (League Client Update) API** and **Live Client Data API**, styled after the League of Legends Hextech client UI.

Control your queue, Champion Select, runes, skins, and live match strategy from your phone over Wi-Fi—**without touching Riot Vanguard or modifying the game**.

---

## Features

- **1-Click Desktop App**: Runs silently in the background and pops open a compact QR window ready to scan.
- **Session-Token Security**: Generates a per-session token embedded right into the QR code URL (`?token=...`) so unauthorized devices on shared Wi-Fi cannot access your client.
- **Waiting for Queue & Special Modes**:
  - Live `MM:SS` queue timer, **Find Match / Cancel Queue**, and **Party Leader Guard** (disables queue controls when you aren't party leader).
  - **Low-Priority / Penalized Queue** countdowns and custom themes for Ranked, ARAM, Arena, and URF.
- **AFK Companion Safety Net**:
  - **Auto-Accept Match** (runs on your PC server even if your phone locks).
  - **AFK Backup (Ban / Pick)**: Optional priority fallback list that auto-locks your backup ban/pick at 4 seconds left if you step away.
  - **Keep Screen Awake** (Screen Wake Lock API).
- **Champion Select**:
  - **Hextech Coach**: Live draft archetypes, Early/Mid/Late power curves, win condition, role-aware pick suggestions, lane matchup tips, and 1-tap **Apply Coach Runes**.
  - **Draft Threat Alerts** (Full AD/AP, Heavy Healing, Heavy CC, Tank-Heavy) before the match starts.
  - **Trade & Pick-Order Swap Prompts** with 1-tap Accept / Decline.
  - **Ban, Hover & Lock In** with search, role filters, and **★ Favorite Champions** pinned to the top.
  - **Team Chat & Quick Replies**: Read and send Champion Select team messages from your phone with 1-tap quick replies.
  - **Editable Rune Pages (Custom & Presets)**: Pick all 9 individual runes (Primary, Secondary, Stat Shards); editing a preset automatically saves to a custom slot.
  - **Summoner Spells & Owned Skin Picker** with champion splash art.
- **In-Game Live Match Companion**:
  - **Matchup & Build Advice**: Lane opponent tips, enemy threat summary, and prioritized adaptive item recommendations.
  - **Player Scouting**: Rank, win rate, and computed **Strengths / Weaknesses** tags for all 10 players.
  - **Live Scoreboard**: Real-time KDA, CS, levels, and bought items.
- **Post-Game Play Again**: Return directly to the lobby from your phone when a match ends.
- **Auto-Updating Patch Data**: Pulls live Data Dragon champions, runes, spells, and self-healing adaptive counter-items on startup, backed by automated weekly League Patch Watch checks (GitHub Actions) and Dependabot.
- **Interactive Demo Mode**: Test every single screen without queuing into a real match.

---

## Quick Start

### Prerequisites
- **[Node.js 18+](https://nodejs.org/)** installed on your PC/Mac.
- Your phone and computer connected to the **same Wi-Fi network**.

### Windows (1-Click Setup)
1. Download or clone this repository.
2. Double-click **`Setup.cmd`**.
   - It installs dependencies, creates a **Hextech Remote** shortcut on your Desktop, and opens the QR code window.
3. Scan the QR code with your phone's camera.
4. From then on, just double-click **Hextech Remote** on your Desktop. Click **QUIT** in the top-right corner of the PC window when you want to stop the background server.

### macOS
1. Open Terminal in this folder once and make the launcher executable:
   ```bash
   chmod +x start-mac.command
   ```
2. Double-click **`start-mac.command`** (or run `npm install && npm start` and open `http://localhost:3000/?qr=1`).

---

## Troubleshooting

- **Phone says Unauthorized or won't load**:
  - Rescan the QR code from the PC window after restarting the server so your phone saves the new session token.
  - Make sure Windows Firewall allows **Node.js** on your current network profile (Private/Public).
  - If you have VPN or VM adapters (VirtualBox, VMware, WSL, Hyper-V), tap the adapter buttons inside the **QR** modal to switch to your real Wi-Fi adapter, or set `HOST_IP`.
- **Add to Home Screen**: On iOS Safari or Android Chrome, tap **Add to Home Screen** for a full-screen app experience.
- **Environment Overrides** (optional, see `.env.example`):
  - `PORT=3001` — change the server port if `3000` is in use.
  - `HOST_IP=192.168.1.50` — force a specific LAN IP for the QR code.
  - `APP_TOKEN=...` — set a fixed session token instead of generating a random one per launch.
  - `LCU_LOCKFILE=...` — point to a custom League `lockfile` path.

---

## Disclaimer

Hextech Remote is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and League of Legends are trademarks or registered trademarks of Riot Games, Inc. Use third-party LCU tools at your own discretion.
