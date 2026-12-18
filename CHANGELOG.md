# Changelog

All notable changes to Qnook. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [0.4.0] - 2026-12-18

### Added

- Three new themes: Midnight (navy, sky blue), Velvet (plum, pink) and Daylight (a light theme with white panels). Grove and Dusk stay.
- Accent colour setting: the theme's own colour, eight presets (Green, Amber, Sky, Violet, Pink, Coral, Teal, Lemon), or any custom colour from a colour picker. Open YouTube tabs update as you drag.
- Text drawn in the accent colour is lightened or darkened automatically so it stays readable on the theme's panels. Black or white is chosen for icons on accent-coloured buttons.
- Popup: theme cards with a small preview of each theme, and a row of colour swatches.

### Changed

- Settings schema 3 adds the accent colour. Settings from 0.3 keep every choice and start with the theme's own accent.
- Seek and volume tracks, hover surfaces and YouTube's link colour now come from theme tokens, so light themes work.

## [0.3.0] - 2026-12-18

### Added

- The side panel has two views. "Now playing" shows the video's cover and title, an "About the channel" card (avatar, name, subscribers, View channel button), an "About this video" card (views, date, description), and the next video in the queue. "Queue" shows the full up-next list.
- A "Now playing view" button in the player bar. It opens that view, or closes the panel when it is already showing.

### Changed

- On watch pages the side panel replaces YouTube's own up-next column, so the list no longer appears twice. Close the panel and YouTube's column comes back. Live chat, open playlists and panels such as the transcript keep the column.
- The side panel now opens on watch pages too (on windows 1200 px and wider), and stays open or closed as you move between pages.
- The queue button switches the panel to the queue view; pressed again, it goes back to the now playing view.
- Popup: "Queue panel" is now "Side panel".

## [0.2.0] - 2026-12-18

A new default look, plus fixes from the 0.1.1 test run on the live site.

### Added

- Grove skin, version 1 (new default): black frame, charcoal panels, green accent (#2EDB7F), white play button.
- Video cards setting in the popup: Square (cropped like album covers, more cards per row, no channel avatar) or Wide (YouTube's full thumbnail).
- Round play button that slides up in the corner of a card or playlist thumbnail on hover.
- Search box as a rounded pill; soft tint at the top of each page; full-height library panel.
- Queue panel redesigned as compact rows: "Now playing" in the accent colour, then "Next up".

### Changed

- Settings schema 2. Settings from 0.1 move to the Grove skin and square cards; Dusk stays available in the popup.
- Player bar: square thumbnail, smaller play button in the skin's play colour, shorter bar.
- Toolbar icon is now green.

### Fixed

- The queue panel's header was hidden under the home page's sticky chip bar (report A4).
- The Mini player button was always disabled because YouTube's controls no longer show a miniplayer button; it now uses YouTube's "i" shortcut on watch pages (report C3).
- The captions button stayed disabled after moving to a video with captions (report B3).
- The volume slider jumped to 100 while playback was stopped.
- Playlist rows showed no play button on hover (report G2).
- Channel pages could still be cut off on the left with the queue panel open (report G3).

## [0.1.1] - 2026-12-18

Fixes from the first test run on the live YouTube site.

### Added

- Mini player button in the player bar. It uses YouTube's own miniplayer, so a video keeps playing while you browse.
- When YouTube stops the video after you leave its page, the bar keeps showing it with the time it stopped at. Pressing play reopens it from that point.

### Fixed

- The bar and queue panel showed "Untitled video" after leaving a watch page or when a hover preview loaded.
- The bridge could read a hover-preview player instead of the main player.
- Channel pages were cut off on the left inside the content panel.
- The queue panel's "Now playing" header could scroll out of view.
- The sidebar ran behind the player bar; the narrow icon sidebar was not a rounded panel.
- The captions button stayed enabled on videos without captions.
- Playlist rows without numbers now get the amber play button on the thumbnail when hovered.

## [0.1.0] - 2026-12-18

### Added

- Dusk skin, version 1: dark panels, amber accent, Figtree typeface.
- Library panel built from YouTube's own sidebar.
- Player bar with play, pause, previous, next, seek, buffered range, volume, mute, speed, captions and full screen.
- Queue panel showing the playing video and up to 20 up-next videos, kept while browsing.
- Ad and live states in the player bar.
- Toolbar popup: on and off switch, skin picker with a Plain YouTube option, queue panel mode.
- Versioned settings with migrations and safe defaults.
- Unit tests, a synthetic browser smoke test, and CI that builds a release zip.

### Known issues

- Not yet checked against the live YouTube site. See `docs/FINDINGS.md`.
