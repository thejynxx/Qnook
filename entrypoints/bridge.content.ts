// Player bridge. Runs in the page's main world, where YouTube's player API lives.
// It accepts only the fixed commands in src/protocol.ts and reports player state
// back to the content script. It never moves, clones or restyles the player.
import { defineContentScript } from 'wxt/utils/define-content-script';
import {
  EMPTY_STATE,
  parseCommand,
  stateMessage,
  type Command,
  type PlaybackStatus,
  type PlayerState,
} from '../src/protocol';

/** The parts of YouTube's player element API the bridge uses. All optional: any may disappear. */
interface YouTubePlayer extends HTMLElement {
  getPlayerState?: () => number;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getVolume?: () => number;
  isMuted?: () => boolean;
  getPlaybackRate?: () => number;
  getVideoData?: () => { video_id?: unknown; title?: unknown; author?: unknown; isLive?: unknown };
  playVideo?: () => void;
  pauseVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume?: (volume: number) => void;
  mute?: () => void;
  unMute?: () => void;
  setPlaybackRate?: (rate: number) => void;
  nextVideo?: () => void;
  previousVideo?: () => void;
  getPlayerResponse?: () => unknown;
}

/** UNVERIFIED: containers of YouTube's hover-preview players, which must never be mistaken for the main player. */
const PREVIEW_CONTAINERS = 'ytd-video-preview, #inline-preview-player, #inline-player, ytd-thumbnail';
/** UNVERIFIED: YouTube's own miniplayer button inside the player controls. */
const MINIPLAYER_BUTTON = '.ytp-miniplayer-button';
const CAPTIONS_BUTTON = '.ytp-subtitles-button';
const STATUS_BY_CODE: Record<number, PlaybackStatus> = {
  [-1]: 'unstarted',
  0: 'ended',
  1: 'playing',
  2: 'paused',
  3: 'buffering',
  5: 'cued',
};

/** The main player: the first #movie_player that is not inside a hover preview. */
function getPlayer(): YouTubePlayer | null {
  for (const el of document.querySelectorAll<YouTubePlayer>('[id="movie_player"]')) {
    if (!el.closest(PREVIEW_CONTAINERS)) return el;
  }
  return null;
}

function visible(el: Element | null): el is HTMLElement {
  return !!el && el.getClientRects().length > 0;
}

/**
 * Whether the current video has captions. YouTube's button label can be stale after
 * in-app navigation (report B3), so the player's own response is checked first.
 * UNVERIFIED: getPlayerResponse and its captions field.
 */
function captionsAvailable(player: YouTubePlayer, button: HTMLElement | null): boolean {
  try {
    const response = player.getPlayerResponse?.();
    if (response && typeof response === 'object') {
      const tracks = (response as { captions?: { playerCaptionsTracklistRenderer?: { captionTracks?: unknown } } })
        .captions?.playerCaptionsTracklistRenderer?.captionTracks;
      return Array.isArray(tracks) && tracks.length > 0;
    }
  } catch {
    /* fall back to the button */
  }
  return visible(button) && button.getAttribute('aria-disabled') !== 'true';
}

/**
 * Sends YouTube's own "i" keyboard shortcut, which opens its miniplayer.
 * UNVERIFIED: whether YouTube accepts a key event that a script created.
 */
function openMiniplayerByShortcut(): void {
  const init: KeyboardEventInit = { key: 'i', code: 'KeyI', bubbles: true, cancelable: true, composed: true };
  const target = document.activeElement instanceof HTMLElement && !document.activeElement.isContentEditable &&
    !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
    ? document.activeElement
    : document.body;
  const down = new KeyboardEvent('keydown', init);
  Object.defineProperty(down, 'keyCode', { get: () => 73 });
  Object.defineProperty(down, 'which', { get: () => 73 });
  target.dispatchEvent(down);
  target.dispatchEvent(new KeyboardEvent('keyup', init));
}

function num(fn: (() => unknown) | undefined, fallback: number): number {
  try {
    const v = fn?.();
    return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
  } catch {
    return fallback;
  }
}

function bufferedEnd(video: HTMLVideoElement | null, time: number): number {
  if (!video) return 0;
  try {
    const ranges = video.buffered;
    for (let i = 0; i < ranges.length; i += 1) {
      if (ranges.start(i) <= time + 0.5 && ranges.end(i) >= time) return ranges.end(i);
    }
  } catch {
    /* buffered can throw while the source changes */
  }
  return 0;
}

function readState(): PlayerState {
  const player = getPlayer();
  if (!player) return EMPTY_STATE;
  if (typeof player.getPlayerState !== 'function' || typeof player.getVideoData !== 'function') {
    return { ...EMPTY_STATE, presence: 'broken' };
  }
  let data: ReturnType<NonNullable<YouTubePlayer['getVideoData']>> = {};
  try {
    data = player.getVideoData() ?? {};
  } catch {
    /* keep defaults */
  }
  const videoId = typeof data.video_id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(data.video_id) ? data.video_id : null;
  const time = num(player.getCurrentTime?.bind(player), 0);
  const duration = num(player.getDuration?.bind(player), 0);
  const video = player.querySelector('video');
  const captionsButton = player.querySelector<HTMLElement>(CAPTIONS_BUTTON);
  let muted = false;
  try {
    muted = player.isMuted?.() === true;
  } catch {
    /* keep default */
  }
  const isLive = data.isLive === true || player.classList.contains('ytp-live');
  const code = num(() => player.getPlayerState?.(), -1);

  return {
    presence: 'ok',
    videoId,
    title: typeof data.title === 'string' ? data.title : '',
    author: typeof data.author === 'string' ? data.author : '',
    status: STATUS_BY_CODE[code] ?? 'unstarted',
    time,
    duration,
    bufferedEnd: bufferedEnd(video, time),
    volume: Math.min(100, num(player.getVolume?.bind(player), 100)),
    muted,
    rate: num(player.getPlaybackRate?.bind(player), 1) || 1,
    isAd: player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting'),
    isLive,
    captionsAvailable: captionsAvailable(player, captionsButton),
    captionsOn: captionsButton?.getAttribute('aria-pressed') === 'true',
    // YouTube's control bar no longer shows a miniplayer button (report C3), but its "i" shortcut works on watch pages.
    miniplayerAvailable: visible(player.querySelector(MINIPLAYER_BUTTON)) || location.pathname === '/watch',
  };
}

function run(command: Command): void {
  const player = getPlayer();
  if (!player) return;
  const state = readState();
  try {
    switch (command.type) {
      case 'hello':
        break;
      case 'toggle':
        if (state.status === 'playing' || state.status === 'buffering') player.pauseVideo?.();
        else player.playVideo?.();
        break;
      case 'next':
        if (!state.isAd) player.nextVideo?.();
        break;
      case 'prev':
        if (state.isAd) break;
        if (state.time > 3 || typeof player.previousVideo !== 'function') player.seekTo?.(0, true);
        else player.previousVideo();
        break;
      case 'seek':
        if (!state.isAd && !state.isLive) player.seekTo?.(Math.min(command.time, state.duration), true);
        break;
      case 'volume':
        player.setVolume?.(command.value);
        if (command.value > 0 && state.muted) player.unMute?.();
        break;
      case 'mute':
        if (command.muted) player.mute?.();
        else player.unMute?.();
        break;
      case 'rate':
        player.setPlaybackRate?.(command.value);
        break;
      case 'captions':
        if (state.captionsAvailable) player.querySelector<HTMLElement>(CAPTIONS_BUTTON)?.click();
        break;
      case 'miniplayer': {
        const button = player.querySelector<HTMLElement>(MINIPLAYER_BUTTON);
        if (visible(button)) button.click();
        else openMiniplayerByShortcut();
        break;
      }
      case 'fullscreen':
        player.querySelector<HTMLElement>('.ytp-fullscreen-button')?.click();
        break;
    }
  } catch (error) {
    console.warn('[Qnook] Player command failed:', command.type, error);
  }
}

export default defineContentScript({
  matches: ['https://www.youtube.com/*'],
  world: 'MAIN',
  runAt: 'document_start',
  main() {
    let last = '';
    let timer = 0;

    const publish = (force = false) => {
      const state = readState();
      const serialized = JSON.stringify(state);
      if (!force && serialized === last) return;
      last = serialized;
      window.postMessage(stateMessage(state), location.origin);
    };

    const schedule = () => {
      window.clearTimeout(timer);
      // Fast while playing so the seek bar moves smoothly; slow otherwise.
      const playing = last.includes('"status":"playing"');
      const delay = document.hidden ? 2000 : playing ? 250 : 1000;
      timer = window.setTimeout(() => {
        publish();
        schedule();
      }, delay);
    };

    window.addEventListener('message', (event) => {
      if (event.source !== window || event.origin !== location.origin) return;
      const command = parseCommand(event.data);
      if (!command) return;
      run(command);
      // Report the result right away so the bar does not lag the click.
      publish(command.type === 'hello');
      schedule();
    });

    document.addEventListener('visibilitychange', schedule);
    schedule();
  },
});
