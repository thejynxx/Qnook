// Messages between the content script (isolated world) and the player bridge
// (page's main world). Both sides validate everything they receive, because any
// script on the page can post a message to the window.

export const NS = 'qnook/1';

export type PlaybackStatus = 'unstarted' | 'ended' | 'playing' | 'paused' | 'buffering' | 'cued';

/** none = YouTube has not created its player yet; broken = player exists but its API is missing. */
export type PlayerPresence = 'none' | 'ok' | 'broken';

export interface PlayerState {
  presence: PlayerPresence;
  videoId: string | null;
  title: string;
  author: string;
  status: PlaybackStatus;
  time: number;
  duration: number;
  bufferedEnd: number;
  volume: number;
  muted: boolean;
  rate: number;
  isAd: boolean;
  isLive: boolean;
  captionsAvailable: boolean;
  captionsOn: boolean;
  /** YouTube's own miniplayer button is on screen, so playback can continue while browsing. */
  miniplayerAvailable: boolean;
}

export const EMPTY_STATE: PlayerState = {
  presence: 'none',
  videoId: null,
  title: '',
  author: '',
  status: 'unstarted',
  time: 0,
  duration: 0,
  bufferedEnd: 0,
  volume: 100,
  muted: false,
  rate: 1,
  isAd: false,
  isLive: false,
  captionsAvailable: false,
  captionsOn: false,
  miniplayerAvailable: false,
};

export type Command =
  | { type: 'hello' }
  | { type: 'toggle' }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'seek'; time: number }
  | { type: 'volume'; value: number }
  | { type: 'mute'; muted: boolean }
  | { type: 'rate'; value: number }
  | { type: 'captions' }
  | { type: 'miniplayer' }
  | { type: 'fullscreen' };

export interface CommandMessage {
  ns: typeof NS;
  to: 'main';
  command: Command;
}

export interface StateMessage {
  ns: typeof NS;
  to: 'isolated';
  state: PlayerState;
}

export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

const STATUSES: readonly PlaybackStatus[] = ['unstarted', 'ended', 'playing', 'paused', 'buffering', 'cued'];
const PRESENCES: readonly PlayerPresence[] = ['none', 'ok', 'broken'];
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finite(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

export function isVideoId(value: unknown): value is string {
  return typeof value === 'string' && VIDEO_ID.test(value);
}

/** Returns a clean copy of a valid command, or null. */
export function parseCommand(value: unknown): Command | null {
  if (!isRecord(value) || value.ns !== NS || value.to !== 'main' || !isRecord(value.command)) return null;
  const c = value.command;
  switch (c.type) {
    case 'hello':
    case 'toggle':
    case 'next':
    case 'prev':
    case 'captions':
    case 'miniplayer':
    case 'fullscreen':
      return { type: c.type };
    case 'seek':
      return finite(c.time, 0, 60 * 60 * 24 * 7) ? { type: 'seek', time: c.time } : null;
    case 'volume':
      return finite(c.value, 0, 100) ? { type: 'volume', value: Math.round(c.value) } : null;
    case 'mute':
      return typeof c.muted === 'boolean' ? { type: 'mute', muted: c.muted } : null;
    case 'rate':
      return (PLAYBACK_RATES as readonly number[]).includes(c.value as number)
        ? { type: 'rate', value: c.value as number }
        : null;
    default:
      return null;
  }
}

/** Returns a clean copy of a valid state, or null. */
export function parseState(value: unknown): PlayerState | null {
  if (!isRecord(value) || value.ns !== NS || value.to !== 'isolated' || !isRecord(value.state)) return null;
  const s = value.state;
  if (!PRESENCES.includes(s.presence as PlayerPresence)) return null;
  if (!STATUSES.includes(s.status as PlaybackStatus)) return null;
  if (s.videoId !== null && !isVideoId(s.videoId)) return null;
  if (typeof s.title !== 'string' || typeof s.author !== 'string') return null;
  const big = 60 * 60 * 24 * 7;
  if (!finite(s.time, 0, big) || !finite(s.duration, 0, big) || !finite(s.bufferedEnd, 0, big)) return null;
  if (!finite(s.volume, 0, 100) || !finite(s.rate, 0.0625, 16)) return null;
  for (const key of ['muted', 'isAd', 'isLive', 'captionsAvailable', 'captionsOn', 'miniplayerAvailable'] as const) {
    if (typeof s[key] !== 'boolean') return null;
  }
  return {
    presence: s.presence as PlayerPresence,
    videoId: s.videoId as string | null,
    title: s.title.slice(0, 300),
    author: s.author.slice(0, 200),
    status: s.status as PlaybackStatus,
    time: s.time,
    duration: s.duration,
    bufferedEnd: s.bufferedEnd,
    volume: s.volume,
    muted: s.muted as boolean,
    rate: s.rate,
    isAd: s.isAd as boolean,
    isLive: s.isLive as boolean,
    captionsAvailable: s.captionsAvailable as boolean,
    captionsOn: s.captionsOn as boolean,
    miniplayerAvailable: s.miniplayerAvailable as boolean,
  };
}

export function commandMessage(command: Command): CommandMessage {
  return { ns: NS, to: 'main', command };
}

export function stateMessage(state: PlayerState): StateMessage {
  return { ns: NS, to: 'isolated', state };
}
