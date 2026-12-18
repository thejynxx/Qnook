// The only module that knows YouTube's element names, selectors and event names.
// Everything here is best effort: YouTube changes its pages without notice, so
// each reader has fallbacks and returns empty data instead of throwing.
//
// Selectors marked UNVERIFIED were written from knowledge of YouTube's desktop
// markup and have not yet been checked against the live site (see docs/FINDINGS.md).

import { isVideoId } from '../protocol';
import { watchUrl } from '../playback';
import { QUEUE_LIMIT } from '../config';

export type PageType = 'home' | 'watch' | 'search' | 'playlist' | 'channel' | 'shorts' | 'other';

export const SELECTORS = {
  app: 'ytd-app',
  pageManager: 'ytd-page-manager',
  guide: '#guide',
  /** UNVERIFIED: right-hand column on the watch page. */
  watchSecondary: 'ytd-watch-flexy #secondary',
  /** UNVERIFIED: one item in the up-next list; old and new renderers. */
  upNextItem: 'ytd-compact-video-renderer, yt-lockup-view-model',
  /** UNVERIFIED: button in YouTube's miniplayer that returns to the watch page. */
  miniplayerExpand: '.ytp-miniplayer-expand-watch-page-button',
  /** UNVERIFIED: the channel block under the video on the watch page. */
  owner: 'ytd-watch-metadata #owner, ytd-video-owner-renderer',
  ownerAvatar: '#avatar img, yt-img-shadow img, img',
  ownerName: 'ytd-channel-name a, ytd-channel-name #text, #channel-name a',
  ownerLink: 'a[href^="/@"], a[href^="/channel/"], a[href^="/c/"], a[href^="/user/"]',
  ownerSubs: '#owner-sub-count',
  /** UNVERIFIED: view count and date, and the description snippet. */
  watchInfo: 'ytd-watch-metadata #info, ytd-watch-info-text #info',
  watchDescription: 'ytd-watch-metadata #attributed-snippet-text, ytd-watch-metadata #description-inline-expander yt-attributed-string, ytd-text-inline-expander yt-attributed-string',
} as const;

/** YouTube fires these on its own in-app navigation. */
export const NAVIGATION_EVENTS = ['yt-navigate-finish', 'yt-page-data-updated'] as const;

export function pageTypeFromUrl(url: string): PageType {
  let u: URL;
  try {
    u = new URL(url, 'https://www.youtube.com');
  } catch {
    return 'other';
  }
  const path = u.pathname;
  if (path === '/' || path === '') return 'home';
  if (path === '/watch') return 'watch';
  if (path === '/results') return 'search';
  if (path === '/playlist') return 'playlist';
  if (path.startsWith('/shorts/')) return 'shorts';
  if (/^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)(\/.*)?$/.test(path)) return 'channel';
  return 'other';
}

export function videoIdFromHref(href: string | null | undefined): string | null {
  if (!href) return null;
  try {
    const u = new URL(href, 'https://www.youtube.com');
    if (u.pathname !== '/watch') return null;
    const id = u.searchParams.get('v');
    return isVideoId(id) ? id : null;
  } catch {
    return null;
  }
}

export interface QueueItem {
  videoId: string;
  title: string;
  channel: string;
}

function cleanText(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function readTitle(item: Element, link: HTMLAnchorElement): string {
  const titled =
    item.querySelector('#video-title') ??
    item.querySelector('h3') ??
    item.querySelector('[class*="title"]');
  return cleanText(titled?.textContent) || cleanText(link.title) || cleanText(link.getAttribute('aria-label'));
}

function readChannel(item: Element): string {
  const channel =
    item.querySelector('ytd-channel-name #text') ??
    item.querySelector('ytd-channel-name') ??
    item.querySelector('[class*="metadata"] [class*="metadata-text"]');
  return cleanText(channel?.textContent);
}

/** Reads the watch page's up-next list. Returns [] if it is not on the page. */
export function readUpNext(root: ParentNode = document): QueueItem[] {
  const secondary = root.querySelector(SELECTORS.watchSecondary);
  if (!secondary) return [];
  const items: QueueItem[] = [];
  const seen = new Set<string>();
  for (const item of secondary.querySelectorAll(SELECTORS.upNextItem)) {
    // Nested renderers (a lockup inside a compact renderer) would count twice.
    if (item.parentElement?.closest(SELECTORS.upNextItem)) continue;
    const link = item.querySelector<HTMLAnchorElement>('a[href*="/watch?v="]');
    const videoId = videoIdFromHref(link?.getAttribute('href'));
    if (!link || !videoId || seen.has(videoId)) continue;
    const title = readTitle(item, link);
    if (!title) continue;
    seen.add(videoId);
    items.push({ videoId, title, channel: readChannel(item) });
    if (items.length >= QUEUE_LIMIT) break;
  }
  return items;
}

export interface HealthReport {
  app: boolean;
  pageManager: boolean;
  guide: boolean;
}

/** The skin is only safe on YouTube's desktop app shell. */
export function checkHealth(root: ParentNode = document): HealthReport {
  return {
    app: root.querySelector(SELECTORS.app) !== null,
    pageManager: root.querySelector(SELECTORS.pageManager) !== null,
    guide: root.querySelector(SELECTORS.guide) !== null,
  };
}

/**
 * Goes to a video's watch page, preferring routes that keep playback going:
 * YouTube's miniplayer expand button for the video already playing, then one of
 * YouTube's own links (its router handles the click), then a normal page load.
 */
export function goToVideo(videoId: string, playingVideoId: string | null, startAt = 0): void {
  if (!isVideoId(videoId)) return;
  const onWatch = pageTypeFromUrl(location.href) === 'watch';
  const currentId = new URL(location.href).searchParams.get('v');
  if (onWatch && currentId === videoId) return;

  const expand = document.querySelector<HTMLElement>(SELECTORS.miniplayerExpand);
  if (videoId === playingVideoId && expand && expand.getClientRects().length > 0) {
    expand.click();
    return;
  }
  const link = document.querySelector<HTMLAnchorElement>(`ytd-app a[href^="/watch?v=${videoId}"]`);
  if (link) {
    link.click();
    return;
  }
  location.assign(watchUrl(videoId, startAt));
}

export interface ChannelInfo {
  /** The video this was read for, so a slow page cannot attach it to the wrong video. */
  videoId: string;
  name: string;
  /** A path on youtube.com, like /@handle. */
  path: string | null;
  avatarUrl: string | null;
  subscribers: string;
  info: string;
  description: string;
}

const CHANNEL_PATH = /^\/(@[^/?#\s]+|channel\/[\w-]+|c\/[^/?#\s]+|user\/[^/?#\s]+)$/;
const IMAGE_HOSTS = ['.ggpht.com', '.googleusercontent.com', '.ytimg.com'];

/** Accepts only channel paths on youtube.com, never other sites or scripts. */
export function cleanChannelPath(href: string | null | undefined): string | null {
  if (!href) return null;
  try {
    const u = new URL(href, 'https://www.youtube.com');
    if (u.origin !== 'https://www.youtube.com') return null;
    return CHANNEL_PATH.test(u.pathname) ? u.pathname : null;
  } catch {
    return null;
  }
}

/** Accepts only Google image hosts, and asks for a larger avatar than the 48 px one on the page. */
export function cleanAvatarUrl(src: string | null | undefined, size = 240): string | null {
  if (!src) return null;
  try {
    const u = new URL(src, 'https://www.youtube.com');
    if (u.protocol !== 'https:' || !IMAGE_HOSTS.some((h) => u.hostname.endsWith(h))) return null;
    return u.href.replace(/=s\d+(-|$)/, `=s${size}$1`);
  } catch {
    return null;
  }
}

function clip(text: string, max: number): string {
  const t = cleanText(text).replace(/\s*(…|\.\.\.)?\s*(more|Show less)$/i, '');
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Reads the channel and description of the video on a watch page. Null if not there yet. */
export function readChannelInfo(videoId: string, root: ParentNode = document): ChannelInfo | null {
  const owner = root.querySelector(SELECTORS.owner);
  if (!owner) return null;
  const name = cleanText(owner.querySelector(SELECTORS.ownerName)?.textContent);
  if (!name) return null;
  const link = owner.querySelector<HTMLAnchorElement>(SELECTORS.ownerLink);
  const avatar = owner.querySelector<HTMLImageElement>(SELECTORS.ownerAvatar);
  return {
    videoId,
    name,
    path: cleanChannelPath(link?.getAttribute('href')),
    avatarUrl: cleanAvatarUrl(avatar?.getAttribute('src')),
    subscribers: clip(owner.querySelector(SELECTORS.ownerSubs)?.textContent ?? '', 60),
    info: clip(root.querySelector(SELECTORS.watchInfo)?.textContent ?? '', 120),
    description: clip(root.querySelector(SELECTORS.watchDescription)?.textContent ?? '', 400),
  };
}

/** Goes to a channel, through YouTube's own link when one is on the page so playback keeps going. */
export function goToChannel(path: string): void {
  const clean = cleanChannelPath(path);
  if (!clean) return;
  const link = document.querySelector<HTMLAnchorElement>(`ytd-app a[href="${CSS.escape(clean)}"]`);
  if (link) {
    link.click();
    return;
  }
  location.assign(clean);
}
