// Styles for the shell's shadow root, kept as a string so they can be adopted
// with CSSStyleSheet.replaceSync (no <style> markup, no Trusted Types sink).
export default String.raw`
/* Styles for the shell inside its shadow root. Tokens come from <html>, because
   custom properties inherit through the shadow boundary. */

:host {
  all: initial;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

.shell {
  font-family: var(--qn-font);
  color: var(--qn-text);
  font-size: var(--qn-text-md);
  -webkit-font-smoothing: antialiased;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
}

button:disabled {
  cursor: default;
  opacity: 0.4;
}

:focus-visible {
  outline: 2px solid var(--qn-focus);
  outline-offset: 2px;
}

.ghost {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--qn-radius-pill);
  color: var(--qn-text-2);
  transition: color var(--qn-dur) var(--qn-ease), background-color var(--qn-dur) var(--qn-ease);
}

.ghost:not(:disabled):hover {
  color: var(--qn-text);
  background: var(--qn-hover);
}

.ghost[aria-pressed='true'] {
  color: var(--qn-accent-text);
}

.ghost.text {
  width: auto;
  min-width: 40px;
  padding: 0 8px;
  font-size: var(--qn-text-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* ---------------- Player bar ---------------- */

.bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2100;
  height: var(--qn-bar-h);
  padding: 0 16px;
  display: grid;
  grid-template-columns: minmax(180px, 30%) minmax(320px, 1fr) minmax(180px, 30%);
  align-items: center;
  gap: 16px;
  background: var(--qn-bg);
}

.now {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.thumb {
  width: 56px;
  height: 56px;
  flex: none;
  object-fit: cover;
  border-radius: var(--qn-radius-sm);
  background: var(--qn-raised);
}

.meta {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.title {
  text-align: left;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.title:not(:disabled):hover {
  text-decoration: underline;
}

.bar[data-idle] .title:disabled {
  opacity: 1;
  color: var(--qn-text-2);
}

.author {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.center {
  display: grid;
  justify-items: center;
  gap: 4px;
  min-width: 0;
}

.controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.play {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--qn-radius-pill);
  background: var(--qn-play-bg);
  color: var(--qn-play-fg);
  transition: transform var(--qn-dur) var(--qn-ease), background-color var(--qn-dur) var(--qn-ease);
}

.play svg {
  fill: currentColor;
}

.play:not(:disabled):hover {
  transform: scale(1.06);
}

.progress {
  width: 100%;
  max-width: 640px;
  display: grid;
  grid-template-columns: 48px 1fr 48px;
  align-items: center;
  gap: 8px;
}

.time {
  font-size: var(--qn-text-xs);
  color: var(--qn-text-2);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.time.total {
  text-align: left;
}

.time[data-badge] {
  justify-self: start;
  padding: 1px 6px;
  border-radius: var(--qn-radius-pill);
  background: var(--qn-accent);
  color: var(--qn-on-accent);
  font-weight: 700;
  letter-spacing: 0.04em;
}

.side {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.vol {
  display: flex;
  align-items: center;
  gap: 4px;
}

.volume {
  width: 96px;
}

/* Range inputs: a thin track that thickens on hover, accent fill for the played part. */
input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 16px;
  margin: 0;
  background: transparent;
  cursor: pointer;
  --played: 0%;
  --buffered: 0%;
}

input[type='range']:disabled {
  cursor: default;
}

input[type='range']::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: var(--qn-radius-pill);
  background: linear-gradient(
    to right,
    var(--qn-text) 0 var(--played),
    var(--qn-track-buffered) var(--played) var(--buffered),
    var(--qn-track) var(--buffered) 100%
  );
}

input[type='range']:not(:disabled):is(:hover, :focus-visible)::-webkit-slider-runnable-track {
  background: linear-gradient(
    to right,
    var(--qn-accent) 0 var(--played),
    var(--qn-track-buffered) var(--played) var(--buffered),
    var(--qn-track) var(--buffered) 100%
  );
}

input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  margin-top: -4px;
  border-radius: 50%;
  background: var(--qn-text);
  opacity: 0;
  transition: opacity var(--qn-dur) var(--qn-ease);
}

input[type='range']:not(:disabled):is(:hover, :focus-visible)::-webkit-slider-thumb {
  opacity: 1;
}

.bar[data-ad] .seek::-webkit-slider-runnable-track {
  background: linear-gradient(to right, var(--qn-accent) 0 var(--played), var(--qn-track) var(--played) 100%);
}

/* ---------------- Queue panel ---------------- */

.panel {
  position: fixed;
  top: var(--qn-top, 56px);
  right: var(--qn-gap);
  bottom: calc(var(--qn-bar-h) + var(--qn-gap));
  width: var(--qn-panel-w);
  /* Above YouTube's sticky chip bar and frosted header layer, below its menus and dialogs. */
  z-index: 2100;
  display: flex;
  flex-direction: column;
  background: var(--qn-panel);
  border-radius: var(--qn-radius-lg);
  /* clip, not hidden: a hidden container can still be scrolled by focus, which pushed the header out of view */
  overflow: clip;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 8px 0 16px;
}

h2 {
  margin: 0;
  font-size: var(--qn-text-md);
  font-weight: 700;
}

h2.tab {
  padding: 8px 0 6px;
  border-bottom: 2px solid var(--qn-accent);
}

h3 {
  margin: 20px 4px 8px;
  font-size: var(--qn-text-lg);
  font-weight: 700;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px 16px 16px;
  scrollbar-width: thin;
  scrollbar-color: var(--qn-hover) transparent;
}

.np {
  display: grid;
}

.row.current .row-title {
  color: var(--qn-accent-text);
}

.queue {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2px;
}

.row {
  width: 100%;
  display: grid;
  grid-template-columns: 48px 1fr;
  align-items: center;
  gap: 12px;
  padding: 6px;
  border-radius: var(--qn-radius);
  text-align: left;
  transition: background-color var(--qn-dur) var(--qn-ease);
}

.row:hover {
  background: var(--qn-hover);
}

.row-thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 4px;
  background: var(--qn-raised);
}

.row-text {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.row-title,
.row-sub {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-title {
  font-size: var(--qn-text-lg);
  font-weight: 500;
}

.row-sub {
  font-size: var(--qn-text-sm);
  color: var(--qn-text-2);
}

.empty {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  line-height: 1.5;
}

/* ---------------- Now playing view ---------------- */

.view {
  display: grid;
  gap: 16px;
}

.queue-view {
  gap: 0;
}

.cover-button {
  display: block;
  width: 100%;
  border-radius: var(--qn-radius);
}

.cover {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--qn-radius);
  background: var(--qn-raised);
}

.np-head {
  display: grid;
  gap: 4px;
}

.np-title {
  text-align: left;
  font-size: var(--qn-text-xl);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.np-title:hover,
.link:hover {
  text-decoration: underline;
}

.np-author {
  justify-self: start;
  text-align: left;
  color: var(--qn-text-2);
  font-size: var(--qn-text-md);
}

.np-author.link:hover {
  color: var(--qn-text);
}

.card {
  display: grid;
  gap: 12px;
  padding: 16px;
  border-radius: var(--qn-radius);
  background: var(--qn-raised);
}

.card h3.card-label {
  margin: 0;
  font-size: var(--qn-text-lg);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.channel-row {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.avatar {
  width: 72px;
  height: 72px;
  flex: none;
  border-radius: 50%;
  object-fit: cover;
  background: var(--qn-hover);
}

.avatar.placeholder {
  display: grid;
  place-items: center;
  font-size: 28px;
  font-weight: 700;
  color: var(--qn-text-2);
}

.channel-text {
  min-width: 0;
  display: grid;
  gap: 4px;
}

.channel-name {
  font-size: var(--qn-text-lg);
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.channel-subs,
.meta-line,
.hint {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  margin: 0;
}

.desc {
  margin: 0;
  color: var(--qn-text-2);
  font-size: var(--qn-text-md);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-line;
}

.pill {
  justify-self: start;
  padding: 6px 16px;
  border: 1px solid var(--qn-text-2);
  border-radius: var(--qn-radius-pill);
  font-size: var(--qn-text-sm);
  font-weight: 700;
  transition: border-color var(--qn-dur) var(--qn-ease), transform var(--qn-dur) var(--qn-ease);
}

.pill:hover {
  border-color: var(--qn-text);
  transform: scale(1.04);
}

.text-link {
  color: var(--qn-text-2);
  font-size: var(--qn-text-sm);
  font-weight: 700;
}

.text-link:hover {
  color: var(--qn-text);
  text-decoration: underline;
}

.next-card .row {
  padding: 4px;
}

/* ---------------- Narrow windows ---------------- */

@media (max-width: 900px) {
  .bar {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .side .vol,
  .side .text,
  .progress {
    display: none;
  }
  .center {
    justify-items: end;
  }
}

@media (max-width: 1100px) {
  .volume {
    width: 64px;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
`;
