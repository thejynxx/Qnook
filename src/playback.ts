// What the player bar shows when YouTube has stopped the player, for example
// after leaving a watch page without the miniplayer. Qnook remembers the last
// real video and where it was, so the user can pick it up again.
import { EMPTY_STATE, isVideoId, type PlayerState } from './protocol';

export interface ResumePoint {
  videoId: string;
  title: string;
  author: string;
  time: number;
  duration: number;
}

export interface PendingSeek {
  videoId: string;
  time: number;
  until: number;
}

/**
 * A real, loaded video. YouTube keeps the last video id on a stopped or reused
 * player but clears its title, which used to show up as "Untitled video".
 */
export function isLoaded(state: PlayerState): boolean {
  return state.presence === 'ok' && state.videoId !== null && state.title.trim() !== '';
}

export function resumePointFrom(state: PlayerState): ResumePoint | null {
  if (!isLoaded(state) || state.isAd || state.isLive || state.videoId === null) return null;
  return {
    videoId: state.videoId,
    title: state.title,
    author: state.author,
    time: state.time,
    duration: state.duration,
  };
}

/** A paused-looking state built from a resume point, for the bar and queue panel. */
export function resumeState(point: ResumePoint): PlayerState {
  return {
    ...EMPTY_STATE,
    presence: 'ok',
    videoId: point.videoId,
    title: point.title,
    author: point.author,
    status: 'paused',
    time: point.time,
    duration: point.duration,
  };
}

/** Watch page URL, with a start time when it is worth keeping (over 5 seconds). */
export function watchUrl(videoId: string, startAt = 0): string {
  if (!isVideoId(videoId)) return '/';
  const t = startAt > 5 ? `&t=${Math.floor(startAt)}s` : '';
  return `/watch?v=${encodeURIComponent(videoId)}${t}`;
}

/** True when a resumed video has loaded from the start and should jump to the saved time. */
export function shouldSeekTo(state: PlayerState, pending: PendingSeek | null, now: number): boolean {
  if (!pending || now > pending.until) return false;
  if (!isLoaded(state) || state.videoId !== pending.videoId || state.isAd) return false;
  if (state.duration <= 0 || pending.time >= state.duration - 2) return false;
  // YouTube sometimes resumes on its own; only step in if it started well before the saved time.
  return state.time < pending.time - 3;
}
