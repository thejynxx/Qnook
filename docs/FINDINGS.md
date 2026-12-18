# Findings and live-site checklist

Qnook 0.1.0 was built without access to youtube.com. Its first live test ran on 18 December 2026 (Chrome, signed-in YouTube Premium account, 1440 x 900), driven by a browser agent through Chrome DevTools. Results are below; 0.1.1 fixes the failures and needs a re-check.

## Live test, 18 December 2026 (version 0.1.0)

| Check | Result | Notes |
| --- | --- | --- |
| A1 skin, font, panels on Home | Pass | Audit JSON confirmed every selector in the theme |
| A2 sidebar panel scrolls | Pass, 2 bugs | Ran behind the bar; narrow icon sidebar unstyled. Fixed in 0.1.1 |
| A3 hover play button on cards | Pass | |
| A4 queue panel open on Home | Pass, 1 bug | Header sometimes scrolled out of view. Fixed in 0.1.1 |
| A5 panel closes below 1200 px, opens from the bar | Pass | A manual toggle keeps it open on resize, by design |
| B1, B2 bar shows the right video and time | Pass | |
| B3 bar controls | 8 of 9 pass | Full screen untested (DevTools viewport emulation blocks it). Captions stayed enabled without captions: fixed |
| B4 arrow key on the seek bar | Pass | No double jump |
| B5 up-next column panel | Pass | |
| C2 to C5 playing while browsing | **Fail** | Clicking the YouTube logo stopped the video, no miniplayer, bar showed "Untitled video", reopening restarted at 0:00. 0.1.1 adds a mini player button, keeps the stopped video in the bar and resumes at the saved time |
| D1, D2 queue kept after browsing, items open smoothly | Pass | |
| E1 live stream LIVE badge | Pass | |
| F ads | Not tested | Premium account, no ads |
| G1 search | Pass | |
| G2 playlist row hover | Fail | That playlist has no row numbers. 0.1.1 adds the thumbnail play button to rows |
| G3 channel page | Fail | Left side clipped. 0.1.1 removes the panel's overflow clipping |
| H1, H2 20 page changes, console | Pass | One shell, no Qnook errors |
| I1, I2 switch off and on | Pending | |
| J1 smoothness | Partial | Qnook on: layout shift 0.00, no Qnook frames in forced reflows. Off comparison pending |

Verified selectors: `ytd-app`, `ytd-page-manager#page-manager`, `tp-yt-app-drawer#guide #contentContainer`, `#guide-inner-content`, `ytd-rich-item-renderer`, `yt-thumbnail-view-model` (new thumbnails; `ytd-thumbnail` is rare now), `ytd-watch-flexy #secondary`, `yt-lockup-view-model` (up next; `ytd-compact-video-renderer` count was 0), `#movie_player` API, `.ytp-subtitles-button`, `.ytp-fullscreen-button`, `ytd-miniplayer`, the `--yt-spec-base-background` variable.

Still unverified: `.ytp-miniplayer-button`, `.ytp-miniplayer-expand-watch-page-button`, `.ad-showing`, hover-preview player containers.

## What has been verified

| Check | How | Result |
| --- | --- | --- |
| Type-check, lint-free build | `npm run check` | Passes |
| Settings (including upgrades from schemas 1 and 2), protocol, adapter, playback, format, colour maths, and every theme's tokens and contrast | 73 Vitest unit tests | Pass |
| Extension loads, Grove skin applies, square cards are 1:1 with 4 per row and no avatar, hover play button shows, wide cards return to 16:9, Dusk switch works without a reload, shell mounts once, bar drives a player, panel closes below 1200 px, forged commands ignored | `tests/e2e/smoke.mjs` on a **synthetic** page served at www.youtube.com | Passes |
| No Trusted Types sinks in the built files | Search of `.output/chrome-mv3` for innerHTML, outerHTML, insertAdjacentHTML, eval, new Function, document.write | None found |

## To check on the live site

Open YouTube with Qnook loaded, signed in, at 1440 px wide. For each row, write what happened and fix the selector in `src/adapters/youtube.ts` or the CSS file named.

| # | Check | Depends on | File |
| --- | --- | --- | --- |
| 1 | Colours change everywhere, in both YouTube's dark and light themes | `--yt-spec-*` variable names | `src/theme/base.css` |
| 2 | Figtree shows in titles, sidebar and search, but not in captions | `ytd-app`, `#movie_player` | `src/theme/base.css` |
| 3 | Sidebar appears as a rounded panel and scrolls | `tp-yt-app-drawer#guide #contentContainer`, `#guide-inner-content` | `src/theme/layout.css` |
| 4 | Content area is a rounded panel with room for the bar and queue | `ytd-page-manager#page-manager`, `--ytd-masthead-height` | `src/theme/layout.css` |
| 5 | Home cards show the round play button (green in Grove) on hover | `ytd-rich-item-renderer`, `ytd-thumbnail` or `yt-thumbnail-view-model` | `src/theme/pages.css` |
| 6 | Player bar shows the title, time and buffered range, and every button works | `#movie_player` API: `getPlayerState`, `getVideoData`, `seekTo`, `setVolume`, `nextVideo` and others | `entrypoints/bridge.content.ts` |
| 7 | Captions and full-screen buttons work | `.ytp-subtitles-button`, `.ytp-fullscreen-button` | `entrypoints/bridge.content.ts` |
| 8 | During an ad, the bar shows "Ad", seeking is disabled and YouTube's ad controls still work | `.ad-showing`, `.ad-interrupting` on the player | `entrypoints/bridge.content.ts` |
| 9 | A live stream shows "LIVE" instead of a duration | `getVideoData().isLive`, `.ytp-live` | `entrypoints/bridge.content.ts` |
| 10 | The up-next list fills the queue panel, and stays after browsing away | `ytd-watch-flexy #secondary`, `ytd-compact-video-renderer`, `yt-lockup-view-model` | `src/adapters/youtube.ts` |
| 11 | **Playback continues when you leave a watch page** (YouTube's miniplayer) and the bar still controls it | YouTube's miniplayer setting | Notes only |
| 12 | The miniplayer sits above the bar and beside the queue panel | `ytd-miniplayer` | `src/theme/layout.css` |
| 13 | Clicking the bar's title returns to the watch page without restarting the video | `.ytp-miniplayer-expand-watch-page-button` | `src/adapters/youtube.ts` |
| 14 | Twenty in-app page changes leave one shell and a clean console | `yt-navigate-finish` | `entrypoints/youtube.content/index.ts` |
| 15 | Full screen hides the shell completely | `fullscreenchange` | `src/theme/base.css` |
| 16 | Turning Qnook off in the popup restores YouTube exactly, with no reload | Attributes on `<html>` | `entrypoints/youtube.content/index.ts` |
| 17 | Scrolling the home feed feels as smooth as plain YouTube | Everything above | Measure in phase 5 |

Check 11 decides the design. If playback stops when leaving a watch page, the player bar still works on watch pages but the "keep playing while you browse" goal needs another route.

## Results of the 0.1.1 live test (18 December 2026)

| Check | Result | Fixed in 0.2.0 |
| --- | --- | --- |
| C1, C2, C4, C5: resume after leaving a watch page; miniplayer above the bar and beside the panel; bar controls the miniplayer; title returns without restart | Pass | |
| A2: sidebar panel stops above the bar | Pass (minor clipping of "Subscriptions" in the narrow sidebar) | Not yet |
| A4: queue header under the home chip bar | Fail | Panel z-index raised above the chip bar and frosted header |
| B3: captions button stayed disabled after moving to a captioned video | Fail | Reads the caption track list from the player response first |
| C3: Mini player button always disabled | Fail: YouTube's controls have no miniplayer button; the "i" shortcut works | Sends YouTube's "i" shortcut |
| G2: no play button on playlist rows | Fail | Play button drawn on `a#thumbnail` in playlist rows |
| G3: channel page cut off on the left | Fail | Channel containers capped to the panel width |
| Volume slider showed 100 while stopped | Fail | Keeps the last real volume |
| B3 full screen, I1, I2, J1 | Not tested: the agent could not click the toolbar icon or enter full screen | Open `chrome-extension://<id>/popup.html` in a tab instead of the toolbar icon |

## New checks for 0.2.0

| # | Check | Depends on | File |
| --- | --- | --- | --- |
| 18 | Home cards are squares, with 4 to 7 per row and no gaps at row ends | `ytd-rich-grid-renderer #contents`, `--ytd-rich-grid-items-per-row` | `src/theme/pages.css` |
| 19 | Square cards hide the channel avatar; titles are bold | lockup class names | `src/theme/pages.css` |
| 20 | Shorts shelves keep their tall shape | `ytd-rich-item-renderer[is-slim-media]` | `src/theme/pages.css` |
| 21 | Wide cards (popup) bring back full 16:9 thumbnails without a reload | `data-qnook-cards` | `src/theme/pages.css` |
| 22 | Search box is a rounded pill | `ytd-searchbox` or `yt-searchbox` classes | `src/theme/layout.css` |
| 23 | The Mini player button opens YouTube's miniplayer | YouTube accepting a scripted "i" key press | `entrypoints/bridge.content.ts` |

## New checks for 0.3.0

| # | Check | Depends on | File |
| --- | --- | --- | --- |
| 24 | On a watch page, YouTube's up-next column is gone and the video area widens to fill the space | `#secondary`, `#related` inside `ytd-watch-flexy` | `src/theme/pages.css` |
| 25 | Closing the side panel brings YouTube's up-next column back | `data-qnook-panel` | `src/theme/pages.css` |
| 26 | Live chat, an open playlist and the transcript still show in the right column | `ytd-live-chat-frame`, `ytd-engagement-panel-section-list-renderer[visibility]`, `list=` in the URL | `src/theme/pages.css` |
| 27 | The now playing view shows the right channel avatar, name and subscriber count, also after clicking from one video to another | `ytd-video-owner-renderer`, `#owner-sub-count` | `src/adapters/youtube.ts` |
| 28 | "About this video" shows views, date and the start of the description | `ytd-watch-metadata #info`, `#attributed-snippet-text` | `src/adapters/youtube.ts` |
| 29 | View channel opens the channel without a full page reload, and playback keeps going in the miniplayer | YouTube's own channel link | `src/adapters/youtube.ts` |
| 30 | Queue button switches to the queue and back; the now playing view button closes the panel | | `entrypoints/youtube.content/index.ts` |

## New checks for 0.4.0

| # | Check | Depends on | File |
| --- | --- | --- | --- |
| 31 | Each theme recolours home, watch, search, playlist and channel pages with no leftover YouTube colours | `--yt-spec-*` names | `src/theme/base.css`, `tokens.css` |
| 32 | Daylight: every text, icon and button is readable, including the Subscribe button, menus and the comments | YouTube's light and dark component styles | `src/theme/base.css` |
| 33 | Daylight works whether YouTube's own appearance setting is dark or light | `html[dark]` | `src/theme/base.css` |
| 34 | A custom accent survives navigating between pages and reloading | inline style on `<html>` | `entrypoints/youtube.content/index.ts` |
| 35 | A very dark or very light custom accent keeps active sidebar items and the queue's current title readable | `--qn-accent-text` | `src/colors.ts` |

## How to capture a fixture

To replace the synthetic adapter fixture with a real one: on a watch page, open DevTools, right-click `#secondary` in the Elements panel, choose **Copy > Copy outerHTML**, paste it into `tests/fixtures/`, and remove names, avatars, account details and anything personal before committing.
