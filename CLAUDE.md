# Qnook: notes for Claude

Qnook is an MIT-licensed Chrome extension (Manifest V3) that gives youtube.com a music-app-style layout. Read README.md for the product and CONTRIBUTING.md for the rules; they apply to you too.

## Current phase

Version 0.4.0 adds five themes and a custom accent colour; 0.3.0 added the side panel's now playing view and replaces YouTube's up-next column on watch pages; 0.2.0 added the Grove skin and square cards (see docs/FINDINGS.md). **Next: live test: checks 18 to 35, re-checks of A4, B3, C3, G2, G3, and the untested I and J.** Ask the user to run each check in their own Chrome and report back; you cannot reach youtube.com from the build environment. Never invent selectors or claim an untested result.

## Commands

- `npm run dev`: Chrome with the extension, reloads on save
- `npm run check`: type-check, unit tests, build
- `npm run test:e2e`: synthetic smoke test (needs a Chromium that allows `--load-extension`, path in `CHROME_PATH`)
- `npm run zip`: release zip in `.output/`
- `node scripts/notices.mjs`: regenerate THIRD_PARTY_NOTICES.md

## Map

- `entrypoints/youtube.content/`: controller (isolated world): settings, page tracking, shell, queue
- `entrypoints/bridge.content.ts`: player bridge (main world)
- `entrypoints/popup/`: toolbar popup
- `src/adapters/youtube.ts`: the only place YouTube selectors and event names live
- `src/protocol.ts`: messages between the two worlds, validated on both sides
- `src/settings.ts`, `src/skins.ts`: versioned settings and the theme registry (keep it in step with `src/theme/tokens.css`; `tests/themes.test.ts` checks)
- `src/colors.ts`: accent colour maths (contrast, readable text, play icon)
- `src/shell/`: player bar and side panel with now playing and queue views (closed Shadow DOM)
- `src/theme/`: tokens, base, layout and per-page CSS, all scoped under `html[data-qnook]`

## Hard rules

- No `innerHTML` or other Trusted Types sinks. Never move or clone YouTube's player.
- Out of scope: ad blocking or skipping, downloads, audio-only, analytics, network requests, payments.
- Permissions stay at `storage` plus `https://www.youtube.com/*`. Ask the user before adding any.
- Never create a public repository, push, tag or publish without the user's explicit yes.
- Brand: Qnook's own name, icon and theme colours. Never use Spotify's or YouTube's names, logos, fonts or exact brand colours.
