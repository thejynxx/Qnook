# Contributing to Qnook

Thanks for helping. Qnook is small on purpose, so please read the rules below before opening a pull request.

## Setup

```bash
npm install
npm run dev     # Chrome with the extension, reloads on save
npm run check   # type-check, unit tests, build
```

The synthetic smoke test needs Playwright and a Chromium build that allows `--load-extension` (Chrome for Testing or Chromium; branded Chrome does not):

```bash
npm run build
CHROME_PATH=/path/to/chrome-for-testing npm run test:e2e
```

## Ground rules

- **YouTube knowledge lives in `src/adapters/youtube.ts` only.** If you need a new selector, add it there with a fallback, and mark it `UNVERIFIED` until it has been checked on the live site.
- **No Trusted Types sinks.** Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `new Function` or inline scripts. Build DOM with `src/shell/dom.ts`.
- **Never move, clone or re-parent YouTube's player.** Style it with CSS only.
- **Native scrolling only.** Animate only `transform` and `opacity`, for 200 ms or less, and respect reduced motion.
- **Fail safe.** If something Qnook needs is missing, switch that feature off and leave YouTube's version visible.
- **Out of scope:** ad blocking or skipping, downloads, audio-only playback, analytics, accounts, payments, and copying any code, icons, fonts or artwork from YouTube, Spotify or other extensions.
- **New dependencies** need a reason in the pull request and an approved licence (`node scripts/notices.mjs --check`).

## Commits and releases

- Small commits in [Conventional Commits](https://www.conventionalcommits.org/) style: `fix(adapters): handle new up-next renderer`.
- The version lives only in `package.json`. Releases are tagged `vX.Y.Z` with a `CHANGELOG.md` entry; CI builds the zip and attaches it with its SHA-256 checksum.
- A big visual redesign becomes a new skin in `src/skins.ts` with its own token block. Keep the previous skin so users can switch back.
- If saved settings change shape, raise `SETTINGS_SCHEMA`, add a step to `MIGRATIONS` in `src/settings.ts`, and add a test that upgrades the old shape.
