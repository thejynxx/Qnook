<p align="center">
  <img src="public/icon/128.png" alt="Qnook" width="96" height="96" />
</p>

<h1 align="center">Qnook</h1>

<p align="center">
  <strong>YouTube, laid out like your favourite music app.</strong><br/>
  A free, open-source Chrome extension that gives youtube.com a library on the left, square album-style cards, a side panel for what's playing and what's next, and a player bar that stays put while you browse.
</p>

<p align="center">
  <a href="../../releases/latest"><img alt="Download the latest release" src="https://img.shields.io/badge/Download-Chrome%20extension-2EDB7F?style=for-the-badge&logo=googlechrome&logoColor=000000&labelColor=121212" /></a>
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-2EDB7F?style=flat-square&logo=googlechrome&logoColor=2EDB7F&labelColor=121212" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-5B9DFF?style=flat-square&logo=typescript&logoColor=5B9DFF&labelColor=121212" />
  <img alt="WXT" src="https://img.shields.io/badge/WXT-0.21-A78BFA?style=flat-square&labelColor=121212" />
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-73%20tests-FFB454?style=flat-square&logo=vitest&logoColor=FFB454&labelColor=121212" />
  <img alt="Playwright" src="https://img.shields.io/badge/Playwright-smoke%20test-2DD4BF?style=flat-square&labelColor=121212" />
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/License-MIT-FFFFFF?style=flat-square&labelColor=121212" /></a>
  <img alt="Status: early preview" src="https://img.shields.io/badge/Status-Early%20preview%20(v0.4.0)-FF5C8A?style=flat-square&labelColor=121212" />
</p>

<p align="center">
  <a href="#what-it-does">What it does</a> ·
  <a href="#install">Install</a> ·
  <a href="#features">Features</a> ·
  <a href="#themes">Themes</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="#authors">Authors</a>
</p>

> [!NOTE]
> Independent open-source project. Not affiliated with, endorsed by or sponsored by Google, YouTube or Spotify. All trademarks belong to their owners.

---

## What it does

<table width="100%">
  <tr>
    <th align="center">🎧 Browse like a library</th>
    <th align="center">▶️ Play from anywhere</th>
    <th align="center">🎨 Make it yours</th>
  </tr>
  <tr>
    <td valign="top"><strong>Square cards and panels.</strong> YouTube's sidebar becomes a rounded library panel, and videos sit in a grid of album-style squares with a play button that slides up on hover.</td>
    <td valign="top"><strong>A player bar that stays.</strong> Play, skip, seek, volume, speed, captions and full screen sit along the bottom and drive YouTube's own player, even after you leave the video's page.</td>
    <td valign="top"><strong>Five themes, any colour.</strong> Pick Grove, Midnight, Velvet, Dusk or the light Daylight theme, then any accent colour. One switch brings plain YouTube back instantly.</td>
  </tr>
</table>

Qnook only restyles the page you already have open. You stay signed in to your own YouTube account, ads play normally, and YouTube's own controls stay available.

> 🤝 **A team-up.** Qnook is built together with [Nandani (@Nandani-9)](https://github.com/Nandani-9). The project also lives at [Nandani-9/QNook](https://github.com/Nandani-9/QNook).

---

## Install

### Download options

| Option | Best for | Updates |
| --- | --- | --- |
| **[GitHub release (zip)](../../releases/latest)** | Trying it today | Manual: download the new zip and reload |
| **Chrome Web Store** | Everyone | Automatic. *Coming soon.* |
| **[Build from source](#getting-started)** | Contributors | `git pull` and rebuild |

### Install from a GitHub release

1. **Download** `qnook-<version>-chrome.zip` from the [latest release](../../releases/latest) and unzip it.
2. **Open** `chrome://extensions` and turn on **Developer mode** (top right).
3. **Load it:** choose **Load unpacked** and pick the unzipped folder.
4. **Open YouTube** or reload a YouTube tab.

> To update, unzip the new release over the same folder and press the reload button on the Qnook card in `chrome://extensions`. Your settings carry over.

### Requirements

- Chrome, Edge, Brave or another Chromium browser, on a desktop or laptop
- Runs only on `https://www.youtube.com/*`
- Permission used: *storage*, for your settings only

---

## Features

| Feature | What you get |
| --- | --- |
| 🟩 **Square cards** | Thumbnails cropped like album covers, 4 to 7 per row, with a slide-up play button. Switch to **Wide** to see full thumbnails. |
| 🎚️ **Player bar** | Play, previous, next, seek with buffered range, volume, speed, captions, mini player and full screen. Shows **Ad** and **LIVE** states. |
| 📻 **Now playing view** | The video, an *About the channel* card (logo, name, subscribers, View channel) and *About this video* (views, date, description). |
| 📜 **Queue** | Up to 20 up-next videos, kept after you browse away. Replaces YouTube's own up-next column while the side panel is open. |
| ⏯️ **Resume** | Leave a video and press play: it reopens where you stopped. |
| 🎨 **Themes and colours** | Five themes, eight preset accents and a custom colour picker. Accent text stays readable on its own. |
| 🔒 **Private by design** | No analytics, no accounts, no servers, no network requests of its own. |
| 🧯 **Fails safe** | If YouTube changes something Qnook needs, only that feature switches off and YouTube's own version comes back. |

---

## Themes

| Theme | Colours | Style |
| --- | --- | --- |
| **Grove** *(default)* | ![#000000](https://img.shields.io/badge/-%20%20%20-000000?style=flat-square) ![#121212](https://img.shields.io/badge/-%20%20%20-121212?style=flat-square) ![#2EDB7F](https://img.shields.io/badge/-%20%20%20-2EDB7F?style=flat-square) | Black and charcoal, green accent, white play button |
| **Midnight** | ![#05070D](https://img.shields.io/badge/-%20%20%20-05070D?style=flat-square) ![#0D1320](https://img.shields.io/badge/-%20%20%20-0D1320?style=flat-square) ![#5B9DFF](https://img.shields.io/badge/-%20%20%20-5B9DFF?style=flat-square) | Deep navy, sky-blue accent |
| **Velvet** | ![#0B0608](https://img.shields.io/badge/-%20%20%20-0B0608?style=flat-square) ![#160D12](https://img.shields.io/badge/-%20%20%20-160D12?style=flat-square) ![#FF5C8A](https://img.shields.io/badge/-%20%20%20-FF5C8A?style=flat-square) | Dark plum, pink accent |
| **Dusk** | ![#0A0A0C](https://img.shields.io/badge/-%20%20%20-0A0A0C?style=flat-square) ![#141417](https://img.shields.io/badge/-%20%20%20-141417?style=flat-square) ![#FFB454](https://img.shields.io/badge/-%20%20%20-FFB454?style=flat-square) | Warm near-black, amber accent |
| **Daylight** | ![#E9E9EC](https://img.shields.io/badge/-%20%20%20-E9E9EC?style=flat-square) ![#FFFFFF](https://img.shields.io/badge/-%20%20%20-FFFFFF?style=flat-square) ![#15803D](https://img.shields.io/badge/-%20%20%20-15803D?style=flat-square) | Light grey and white, green accent |

Accent presets: Green, Amber, Sky, Violet, Pink, Coral, Teal and Lemon, or any colour from the picker. Every theme is checked by the tests for WCAG contrast.

---

## How it works

Qnook never moves, clones or replaces YouTube's video player. It restyles the page with CSS, adds its own player bar and side panel in a closed Shadow DOM, and talks to YouTube's player through a small bridge.

```mermaid
sequenceDiagram
    actor You
    participant Bar as Player bar (Qnook)
    participant CS as Content script
    participant Bridge as Player bridge (page)
    participant YT as YouTube's player

    You->>Bar: Press play
    Bar->>CS: toggle
    CS->>Bridge: postMessage { qnook/1, toggle }
    Bridge->>Bridge: Validate against the fixed command list
    Bridge->>YT: playVideo()
    loop Every 250 ms while playing
        Bridge->>CS: Player state (time, volume, ad, live)
        CS->>Bar: Update
    end
```

### Architecture

```mermaid
flowchart TB
    subgraph Page["youtube.com tab"]
        direction TB
        Theme["Theme layer<br/>tokens.css, base.css"]
        Layout["Page layout<br/>layout.css, pages.css"]
        subgraph Isolated["Content script (isolated world)"]
            Controller["Controller<br/>settings, page tracking, queue, channel"]
            Adapters["Adapters<br/>the only code that knows YouTube's selectors"]
            Shell["Shell (closed Shadow DOM)<br/>player bar, side panel"]
        end
        Bridge["Player bridge (main world)<br/>validated commands only"]
        Player["YouTube's player"]
    end
    Popup["Toolbar popup<br/>theme, colour, cards, side panel"]
    Storage[("chrome.storage.local<br/>versioned settings")]

    Popup --> Storage
    Storage --> Controller
    Controller --> Theme
    Controller --> Layout
    Controller --> Shell
    Controller --> Adapters
    Controller <-->|postMessage| Bridge
    Bridge --> Player
```

| Layer | Where | If it breaks |
| --- | --- | --- |
| **Theme** | `src/theme/tokens.css`, `base.css` | The page looks like plain YouTube |
| **Page layout** | `src/theme/layout.css`, `pages.css` | That page type keeps YouTube's layout |
| **Shell** | `src/shell/` | The shell hides and YouTube's controls stay |
| **Adapters** | `src/adapters/youtube.ts` | One file to fix, with a test that names the selector |
| **Player bridge** | `entrypoints/bridge.content.ts` | The bar hides and YouTube's player keeps working |

---

## Tech stack

| Layer | Technologies | Role and details |
| --- | --- | --- |
| **Extension** | Chrome Manifest V3, [WXT](https://wxt.dev) | Build, manifest, content scripts in the isolated and main worlds |
| **Language** | TypeScript (strict) | No `innerHTML` or other Trusted Types sinks anywhere |
| **UI** | Plain DOM, closed Shadow DOM, CSS custom properties | Player bar and side panel, themed by tokens |
| **Icons and type** | [Lucide](https://lucide.dev) (ISC), [Figtree](https://fonts.google.com/specimen/Figtree) (OFL) | Bundled in the package |
| **Tests** | Vitest, happy-dom, Playwright | 73 unit tests and a browser smoke test on a synthetic page |
| **CI and releases** | GitHub Actions | Type-check, tests, licence check, build, and a release zip with a SHA-256 checksum for every `v*` tag |

---

## Getting started

<details open>
<summary><strong>1. Prerequisites</strong></summary>

- Node.js 20 or newer
- Chrome or another Chromium browser

```bash
git clone https://github.com/thejynxx/QNook.git
cd QNook
npm install
```

</details>

<details>
<summary><strong>2. Run it while you code</strong></summary>

```bash
npm run dev     # opens Chrome with Qnook loaded and reloads on save
```

</details>

<details>
<summary><strong>3. Build and load it yourself</strong></summary>

```bash
npm run build   # output in .output/chrome-mv3
npm run zip     # release zip in .output/
```

Then open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick `.output/chrome-mv3`.

</details>

<details>
<summary><strong>4. Test</strong></summary>

```bash
npm run check       # type-check, unit tests, build
npm run test:e2e    # browser smoke test on a synthetic YouTube-like page
```

The smoke test needs a Chromium build that allows `--load-extension`, such as Chrome for Testing. Point `CHROME_PATH` at it.

</details>

<details>
<summary><strong>5. Release</strong></summary>

1. Update `version` in `package.json` (the only place it is written) and add a `CHANGELOG.md` entry.
2. Commit, then tag: `git tag v0.4.0 && git push --tags`.
3. GitHub Actions builds the zip, adds its checksum and publishes the release with the changelog notes.

</details>

---

## Privacy and permissions

| Permission | Why |
| --- | --- |
| `storage` | Remembers your settings: on or off, theme, accent colour, card shape and side panel mode. Stored only in your browser. |
| Runs on `https://www.youtube.com/*` | That is the only site Qnook changes. |

Qnook reads video titles, channel details and the up-next list from the YouTube page you have open, only to show them in its own panels. Nothing leaves your browser. See [PRIVACY.md](PRIVACY.md).

---

## Roadmap

- [x] **v0.1:** Theme, library panel, player bar, queue, popup, open-source files
- [x] **v0.1.1:** Fixes from the first live YouTube test, resume after leaving a video, mini player
- [x] **v0.2:** Grove theme, square cards, slide-up play buttons
- [x] **v0.3:** Now playing view with channel details; replaces YouTube's up-next column
- [x] **v0.4:** Five themes and custom accent colours
- [ ] **Live test of v0.4** on youtube.com ([checklist](docs/FINDINGS.md))
- [ ] **Smoothness pass:** scrolling within 10% of plain YouTube, measured
- [ ] **Chrome Web Store** release

See [CHANGELOG.md](CHANGELOG.md) for everything that changed.

---

## Contributing

Pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: YouTube selectors live only in `src/adapters/youtube.ts`, nothing uses `innerHTML`, and ad blocking, downloads and data collection are out of scope.

If YouTube changes and something breaks, open an issue with the **"YouTube changed and something broke"** template. Security problems go through [SECURITY.md](SECURITY.md).

---

## Project layout

```
qnook/
├── entrypoints/
│   ├── youtube.content/     # controller (isolated world) + theme CSS entry
│   ├── bridge.content.ts    # player bridge (main world)
│   └── popup/               # toolbar popup: theme, colour, cards, side panel
├── src/
│   ├── adapters/youtube.ts  # the only place YouTube selectors live
│   ├── shell/               # player bar and side panel (closed Shadow DOM)
│   ├── theme/               # tokens, base, layout and per-page CSS
│   ├── colors.ts            # accent colour maths (contrast, readable text)
│   ├── settings.ts          # versioned settings with migrations
│   ├── skins.ts             # theme registry
│   └── protocol.ts          # validated messages between the two worlds
├── tests/                   # Vitest unit tests + e2e smoke test
├── public/                  # icons and fonts
├── docs/FINDINGS.md         # live-site checklist and test results
└── .github/workflows/ci.yml # checks, builds and releases
```

---

## Authors

Qnook is a team-up, built and maintained together. The project lives in two repositories: this one and [Nandani-9/QNook](https://github.com/Nandani-9/QNook). Follow [Nandani on GitHub](https://github.com/Nandani-9) too.

<table>
  <tr>
    <td align="center" width="160">
      <a href="https://github.com/thejynxx"><img src="https://github.com/thejynxx.png?size=160" width="80" height="80" alt="" /><br/><strong>Jynxx</strong></a><br/>
      <sub>@thejynxx</sub>
    </td>
    <td align="center" width="160">
      <a href="https://github.com/Nandani-9"><img src="https://github.com/Nandani-9.png?size=160" width="80" height="80" alt="" /><br/><strong>Nandani</strong></a><br/>
      <sub>@Nandani-9</sub>
    </td>
  </tr>
</table>

---

<p align="center">
  Built by <a href="https://github.com/thejynxx"><strong>Jynxx</strong></a> and <a href="https://github.com/Nandani-9"><strong>Nandani</strong></a>
  · <a href="LICENSE">MIT licence</a> · <a href="THIRD_PARTY_NOTICES.md">Third-party notices</a>
</p>
