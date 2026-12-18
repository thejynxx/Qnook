import { describe, expect, it } from 'vitest';
import { isLoaded, resumePointFrom, resumeState, shouldSeekTo, watchUrl } from '../src/playback';
import { EMPTY_STATE, type PlayerState } from '../src/protocol';

const playing: PlayerState = {
  ...EMPTY_STATE,
  presence: 'ok',
  videoId: 'dQw4w9WgXcQ',
  title: 'Uncle Roger Meets Jamie Oliver',
  author: 'mrnigelng',
  status: 'playing',
  time: 273,
  duration: 1104,
};

describe('isLoaded', () => {
  it('is true for a real video', () => {
    expect(isLoaded(playing)).toBe(true);
  });

  it('is false for a stopped player that kept its id but lost its title', () => {
    // What YouTube reported after leaving a watch page in the live test (shown as "Untitled video" in 0.1.0).
    expect(isLoaded({ ...playing, title: '', status: 'cued', time: 0, duration: 0 })).toBe(false);
    expect(isLoaded({ ...playing, title: '   ' })).toBe(false);
  });

  it('is false with no player or a broken one', () => {
    expect(isLoaded(EMPTY_STATE)).toBe(false);
    expect(isLoaded({ ...playing, presence: 'broken' })).toBe(false);
  });
});

describe('resume points', () => {
  it('remembers id, title, channel and position', () => {
    expect(resumePointFrom(playing)).toEqual({
      videoId: 'dQw4w9WgXcQ',
      title: 'Uncle Roger Meets Jamie Oliver',
      author: 'mrnigelng',
      time: 273,
      duration: 1104,
    });
  });

  it('skips ads, live streams and stopped players', () => {
    expect(resumePointFrom({ ...playing, isAd: true })).toBeNull();
    expect(resumePointFrom({ ...playing, isLive: true })).toBeNull();
    expect(resumePointFrom({ ...playing, title: '' })).toBeNull();
  });

  it('turns a resume point back into a paused state', () => {
    const point = resumePointFrom(playing);
    expect(point).not.toBeNull();
    const state = resumeState(point!);
    expect(state.status).toBe('paused');
    expect(state.time).toBe(273);
    expect(isLoaded(state)).toBe(true);
  });
});

describe('watchUrl', () => {
  it('adds a start time only when it is worth keeping', () => {
    expect(watchUrl('dQw4w9WgXcQ', 273.9)).toBe('/watch?v=dQw4w9WgXcQ&t=273s');
    expect(watchUrl('dQw4w9WgXcQ', 3)).toBe('/watch?v=dQw4w9WgXcQ');
  });

  it('refuses bad ids', () => {
    expect(watchUrl('../../evil')).toBe('/');
  });
});

describe('shouldSeekTo', () => {
  const pending = { videoId: 'dQw4w9WgXcQ', time: 273, until: 10_000 };

  it('seeks once the resumed video has loaded from the start', () => {
    expect(shouldSeekTo({ ...playing, time: 0.4 }, pending, 5_000)).toBe(true);
  });

  it('does not seek when YouTube already resumed near the saved time', () => {
    expect(shouldSeekTo({ ...playing, time: 272 }, pending, 5_000)).toBe(false);
  });

  it('does not seek a different video, an ad, an unloaded player or after the deadline', () => {
    expect(shouldSeekTo({ ...playing, videoId: 'aaaaaaaaaaa', time: 0 }, pending, 5_000)).toBe(false);
    expect(shouldSeekTo({ ...playing, isAd: true, time: 0 }, pending, 5_000)).toBe(false);
    expect(shouldSeekTo({ ...playing, title: '', time: 0 }, pending, 5_000)).toBe(false);
    expect(shouldSeekTo({ ...playing, time: 0 }, pending, 20_000)).toBe(false);
    expect(shouldSeekTo({ ...playing, time: 0 }, null, 5_000)).toBe(false);
  });
});
