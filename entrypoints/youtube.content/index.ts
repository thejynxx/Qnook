// Content script (isolated world). Owns the skin switch, page tracking, the shell
// and the queue. Talks to the player only through the bridge's message protocol.
import './style.css';
import { browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';
import type { ContentScriptContext } from 'wxt/utils/content-script-context';
import {
  BAR_ATTR,
  CARDS_ATTR,
  FULLSCREEN_ATTR,
  PAGE_ATTR,
  PANEL_ATTR,
  PANEL_AUTO_MIN_WIDTH,
  ROOT_ATTR,
  WATCH_ATTR,
  SKIN_ATTR,
} from '../../src/config';
import {
  NAVIGATION_EVENTS,
  SELECTORS,
  checkHealth,
  goToChannel,
  readChannelInfo,
  type ChannelInfo,
  goToVideo,
  pageTypeFromUrl,
  readUpNext,
  type PageType,
  type QueueItem,
} from '../../src/adapters/youtube';
import { EMPTY_STATE, commandMessage, parseState, type Command, type PlayerState } from '../../src/protocol';
import {
  isLoaded,
  resumePointFrom,
  resumeState,
  shouldSeekTo,
  type PendingSeek,
  type ResumePoint,
} from '../../src/playback';
import { DEFAULT_SETTINGS, SETTINGS_KEY, loadSettings, migrateSettings, type Settings } from '../../src/settings';
import { Shell } from '../../src/shell/shell';
import { accentTokens } from '../../src/colors';
import { getSkin } from '../../src/skins';
import type { PanelMode } from '../../src/shell/side-panel';

const CHANNEL_CACHE_LIMIT = 50;

const FONT_FILES = [400, 500, 600, 700].map((weight) => ({ weight, file: `/fonts/figtree-latin-${weight}-normal.woff2` }));
const HEALTH_DELAY_MS = 4000;

class Controller {
  private settings: Settings = DEFAULT_SETTINGS;
  private page: PageType = pageTypeFromUrl(location.href);
  private state: PlayerState = EMPTY_STATE;
  /** The last real video and its position, kept for when YouTube stops its player. */
  private resume: ResumePoint | null = null;
  private pendingSeek: PendingSeek | null = null;
  private queue: QueueItem[] = [];
  /** null = follow the setting and window width; true/false = the user opened or closed it. */
  private panelOverride: boolean | null = null;
  private panelMode: PanelMode = 'now';
  /** Channel details per video, read on watch pages and kept for the side panel. */
  private readonly channels = new Map<string, ChannelInfo>();
  private channelTimer = 0;
  /** Custom accent properties currently set on <html>, so they can be removed exactly. */
  private accentProps: Record<string, string> = {};
  private accentObserver: MutationObserver | null = null;
  private healthy = true;
  private fontsLoaded = false;
  private queueObserver: MutationObserver | null = null;
  private queueTimer = 0;
  private findTimer = 0;
  private resizeFrame = 0;
  private readonly html = document.documentElement;
  private readonly shell: Shell;

  constructor(private readonly ctx: ContentScriptContext) {
    this.shell = new Shell({
      send: (command) => this.send(command),
      togglePlay: () => {
        if (this.resumable) this.continueResume();
        else this.send({ type: 'toggle' });
      },
      openVideo: (videoId) => {
        if (this.resumable && videoId === this.resume?.videoId) this.continueResume();
        else goToVideo(videoId, isLoaded(this.state) ? this.state.videoId : null);
      },
      openChannel: (path) => goToChannel(path),
      // Queue button: opens the queue; pressed again, goes back to the now playing view.
      toggleQueue: () => {
        if (this.panelOpen() && this.panelMode === 'queue') this.panelMode = 'now';
        else this.panelMode = 'queue';
        this.panelOverride = true;
        this.render();
      },
      // Now playing view button: opens that view, or closes the panel if it is showing.
      toggleNowView: () => {
        if (this.panelOpen() && this.panelMode === 'now') this.panelOverride = false;
        else {
          this.panelMode = 'now';
          this.panelOverride = true;
        }
        this.render();
      },
      showQueue: () => {
        this.panelMode = 'queue';
        this.panelOverride = true;
        this.render();
      },
      closePanel: () => {
        this.panelOverride = false;
        this.render();
      },
    });
  }

  async start(): Promise<void> {
    const store = browser.storage.local;
    this.settings = await loadSettings(store);
    this.apply();

    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !(SETTINGS_KEY in changes)) return;
      this.settings = migrateSettings(changes[SETTINGS_KEY]?.newValue);
      this.apply();
    });

    this.ctx.addEventListener(window, 'message', (event: MessageEvent) => {
      if (event.source !== window || event.origin !== location.origin) return;
      const state = parseState(event.data);
      if (state) this.onState(state);
    });

    for (const name of NAVIGATION_EVENTS) {
      this.ctx.addEventListener(document, name as keyof DocumentEventMap, () => this.onNavigate());
    }
    // Fallback in case YouTube renames its navigation events.
    this.ctx.addEventListener(window, 'wxt:locationchange', () => this.onNavigate());

    this.ctx.addEventListener(document, 'fullscreenchange', () => {
      this.html.toggleAttribute(FULLSCREEN_ATTR, document.fullscreenElement !== null);
    });

    this.ctx.addEventListener(window, 'resize', () => {
      cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(() => this.render());
    });

    this.whenBodyReady(() => {
      this.ctx.setTimeout(() => this.checkHealth(), HEALTH_DELAY_MS);
      this.apply();
      this.onNavigate();
      this.send({ type: 'hello' });
    });

    this.ctx.onInvalidated(() => this.teardown());
  }

  private get active(): boolean {
    return this.settings.enabled && this.healthy;
  }

  /** Turns the skin on or off to match settings. Safe to call repeatedly. */
  private apply(): void {
    if (!this.active) {
      this.teardown();
      return;
    }
    this.loadFonts();
    this.html.setAttribute(ROOT_ATTR, 'on');
    this.html.setAttribute(SKIN_ATTR, this.settings.skin);
    this.html.setAttribute(CARDS_ATTR, this.settings.cardShape);
    this.applyAccent();
    this.html.setAttribute(PAGE_ATTR, this.page);
    if (document.body && !this.shell.mounted) {
      this.shell.mount();
      this.paintPlayer();
      this.shell.setQueue(this.visibleQueue());
      this.paintChannel();
    }
    if (document.body && this.page === 'watch' && !this.queueObserver) {
      this.startQueueWatch();
      this.readChannelSoon();
    }
    this.render();
  }

  /** Removes every trace of Qnook from the page. YouTube is left exactly as it was. */
  private teardown(): void {
    for (const attr of [ROOT_ATTR, SKIN_ATTR, CARDS_ATTR, PAGE_ATTR, WATCH_ATTR, BAR_ATTR, PANEL_ATTR, FULLSCREEN_ATTR]) {
      this.html.removeAttribute(attr);
    }
    this.shell.unmount();
    this.stopQueueWatch();
    window.clearTimeout(this.channelTimer);
    this.clearAccent();
  }

  // ---------- Custom accent colour ----------

  /**
   * A custom accent is set as custom properties in <html>'s inline style, which
   * outranks the theme's tokens. If YouTube rewrites that style attribute, the
   * properties are put back.
   */
  private applyAccent(): void {
    const choice = this.settings.accent;
    const next = choice === 'theme' ? {} : accentTokens(choice, getSkin(this.settings.skin));
    this.clearAccent();
    this.accentProps = next;
    this.writeAccent();
    if (Object.keys(next).length > 0) {
      this.accentObserver = new MutationObserver(() => {
        const missing = Object.entries(this.accentProps).some(([k, v]) => this.html.style.getPropertyValue(k) !== v);
        if (missing) this.writeAccent();
      });
      this.accentObserver.observe(this.html, { attributes: true, attributeFilter: ['style'] });
    }
  }

  private writeAccent(): void {
    for (const [k, v] of Object.entries(this.accentProps)) this.html.style.setProperty(k, v);
  }

  private clearAccent(): void {
    this.accentObserver?.disconnect();
    this.accentObserver = null;
    for (const k of Object.keys(this.accentProps)) this.html.style.removeProperty(k);
    this.accentProps = {};
    if (this.html.getAttribute('style') === '') this.html.removeAttribute('style');
  }

  private render(): void {
    if (!this.active) return;
    // The bar hides only if YouTube's player exists but its API is gone.
    const barOn = this.state.presence !== 'broken';
    this.html.setAttribute(BAR_ATTR, barOn ? 'on' : 'off');
    this.shell.setBarVisible(barOn);

    const open = this.panelOpen();
    this.html.setAttribute(PANEL_ATTR, open ? 'open' : 'closed');
    this.shell.setPanel(open, this.panelMode);
  }

  private panelOpen(): boolean {
    if (this.page === 'shorts') return false;
    if (this.panelOverride !== null) return this.panelOverride;
    // On watch pages too: there the panel replaces YouTube's up-next column.
    return this.settings.queuePanel === 'auto' && window.innerWidth >= PANEL_AUTO_MIN_WIDTH;
  }

  private onNavigate(): void {
    // The user's open or closed choice for the panel carries across pages, as in a music app.
    const page = pageTypeFromUrl(location.href);
    this.page = page;
    if (this.active) {
      this.html.setAttribute(PAGE_ATTR, page);
      if (page === 'watch') {
        const hasList = new URL(location.href).searchParams.has('list');
        this.html.setAttribute(WATCH_ATTR, hasList ? 'playlist' : 'video');
      } else this.html.removeAttribute(WATCH_ATTR);
    }
    if (page === 'watch' && this.active) {
      this.startQueueWatch();
      this.readChannelSoon();
    } else this.stopQueueWatch();
    this.render();
  }

  private onState(state: PlayerState): void {
    const changedPresence = state.presence !== this.state.presence;
    const before = this.shownVideoId();
    this.state = state;

    const point = resumePointFrom(state);
    if (point) this.resume = point;
    const pending = this.pendingSeek;
    if (pending) {
      const now = Date.now();
      if (shouldSeekTo(state, pending, now)) {
        this.send({ type: 'seek', time: pending.time });
        this.pendingSeek = null;
      } else if (now > pending.until || (isLoaded(state) && state.videoId === pending.videoId && state.duration > 0)) {
        // Expired, or YouTube already resumed near the saved time on its own.
        this.pendingSeek = null;
      }
    }

    if (!this.active) return;
    this.paintPlayer();
    if (this.shownVideoId() !== before) {
      this.shell.setQueue(this.visibleQueue());
      this.paintChannel();
      if (this.page === 'watch') this.readChannelSoon();
    }
    if (changedPresence) {
      if (state.presence === 'broken') console.warn('[Qnook] YouTube player API not found; player bar hidden.');
      this.render();
    }
  }

  /** YouTube's player has stopped (or been reused for a preview) but we remember a video. */
  private get resumable(): boolean {
    return !isLoaded(this.state) && this.resume !== null;
  }

  private shownVideoId(): string | null {
    if (isLoaded(this.state)) return this.state.videoId;
    return this.resume?.videoId ?? null;
  }

  private paintPlayer(): void {
    if (this.resumable && this.resume) this.shell.update(resumeState(this.resume), true);
    else this.shell.update(isLoaded(this.state) ? this.state : { ...this.state, videoId: null });
  }

  /** Reopens the remembered video and jumps to where it stopped once it loads. */
  private continueResume(): void {
    const point = this.resume;
    if (!point) return;
    this.pendingSeek = { videoId: point.videoId, time: point.time, until: Date.now() + 20_000 };
    goToVideo(point.videoId, null, point.time);
  }

  private send(command: Command): void {
    window.postMessage(commandMessage(command), location.origin);
  }

  private visibleQueue(): QueueItem[] {
    const current = this.shownVideoId();
    return this.queue.filter((item) => item.videoId !== current);
  }

  // ---------- Channel details: read from the watch page, kept per video ----------

  private paintChannel(): void {
    const id = this.shownVideoId();
    this.shell.setChannel(id ? (this.channels.get(id) ?? null) : null);
  }

  /**
   * Reads the channel block a few times until it matches the playing video. After an
   * in-app navigation YouTube can briefly show the previous video's channel, so the
   * name must match the player's own author before it is kept.
   */
  private readChannelSoon(): void {
    window.clearTimeout(this.channelTimer);
    let attempts = 0;
    const attempt = () => {
      const urlId = new URL(location.href).searchParams.get('v');
      if (!urlId || pageTypeFromUrl(location.href) !== 'watch') return;
      const info = readChannelInfo(urlId);
      const playerAuthor = isLoaded(this.state) && this.state.videoId === urlId ? this.state.author : '';
      const trusted = info && (playerAuthor ? info.name === playerAuthor : attempts >= 3);
      if (info && trusted) {
        this.channels.set(urlId, info);
        if (this.channels.size > CHANNEL_CACHE_LIMIT) {
          const oldest = this.channels.keys().next().value;
          if (oldest) this.channels.delete(oldest);
        }
        this.paintChannel();
        // Description and subscriber count can arrive later; read once more.
        if (attempts < 8 && (!info.description || !info.subscribers || !info.avatarUrl)) {
          attempts += 1;
          this.channelTimer = this.ctx.setTimeout(attempt, 1500);
        }
        return;
      }
      attempts += 1;
      if (attempts < 15) this.channelTimer = this.ctx.setTimeout(attempt, 700);
    };
    attempt();
  }

  // ---------- Up-next queue: read from the watch page, kept after leaving it ----------

  private startQueueWatch(): void {
    this.stopQueueWatch();
    let attempts = 0;
    const find = () => {
      const secondary = document.querySelector(SELECTORS.watchSecondary);
      if (!secondary) {
        attempts += 1;
        if (attempts < 20) this.findTimer = this.ctx.setTimeout(find, 500);
        return;
      }
      this.readQueue();
      this.queueObserver = new MutationObserver(() => {
        window.clearTimeout(this.queueTimer);
        this.queueTimer = this.ctx.setTimeout(() => this.readQueue(), 400);
      });
      this.queueObserver.observe(secondary, { childList: true, subtree: true });
    };
    find();
  }

  private stopQueueWatch(): void {
    this.queueObserver?.disconnect();
    this.queueObserver = null;
    window.clearTimeout(this.queueTimer);
    window.clearTimeout(this.findTimer);
  }

  private readQueue(): void {
    const items = readUpNext();
    if (items.length === 0) return; // keep the last good list rather than flashing empty
    this.queue = items;
    this.shell.setQueue(this.visibleQueue());
  }

  // ---------- Startup helpers ----------

  private whenBodyReady(fn: () => void): void {
    if (document.body) fn();
    else this.ctx.addEventListener(document, 'DOMContentLoaded', fn, { once: true });
  }

  private checkHealth(): void {
    const report = checkHealth();
    if (!report.app || !report.pageManager) {
      console.warn('[Qnook] YouTube desktop layout not found; leaving this page unchanged.', report);
      this.healthy = false;
      this.teardown();
    }
  }

  private loadFonts(): void {
    if (this.fontsLoaded) return;
    this.fontsLoaded = true;
    for (const { weight, file } of FONT_FILES) {
      // Fonts added to document.fonts are also available inside the shell's shadow root.
      const url = browser.runtime.getURL(file as Parameters<typeof browser.runtime.getURL>[0]);
      const face = new FontFace('Figtree', `url("${url}") format("woff2")`, { weight: String(weight), display: 'swap' });
      document.fonts.add(face);
      face.load().catch(() => {
        /* the system font fallback is fine */
      });
    }
  }
}

export default defineContentScript({
  matches: ['https://www.youtube.com/*'],
  runAt: 'document_start',
  main(ctx) {
    // Embedded players and other non-app pages keep YouTube's own look.
    if (/^\/(embed|live_chat|tv)(\/|$)/.test(location.pathname)) return;
    void new Controller(ctx).start();
  },
});
