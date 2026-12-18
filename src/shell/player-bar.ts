import {
  Captions,
  ListMusic,
  Maximize,
  Pause,
  PictureInPicture2,
  SquarePlay,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide';
import { clamp, formatRate, formatTime, thumbnailUrl } from '../format';
import { EMPTY_STATE, PLAYBACK_RATES, type Command, type PlayerState } from '../protocol';
import { h, iconButton, setIcon } from './dom';

const SEEK_STEPS = 1000;

export interface PlayerBarActions {
  send(command: Command): void;
  /** Play/pause, or resume the remembered video when YouTube's player has stopped. */
  togglePlay(): void;
  openVideo(videoId: string): void;
  toggleQueue(): void;
  toggleNowView(): void;
}

/** The bar along the bottom. It shows the real player's state and never keeps its own copy. */
export class PlayerBar {
  readonly element: HTMLElement;
  private state: PlayerState = EMPTY_STATE;
  private seeking = false;

  private readonly thumb = h('img', { class: 'thumb', alt: '', width: 56, height: 56, decoding: 'async' });
  private readonly title = h('button', { type: 'button', class: 'title' });
  private readonly author = h('div', { class: 'author' });
  private readonly prev = iconButton('Previous', SkipBack, { class: 'ghost' });
  private readonly play = iconButton('Play', Play, { class: 'play' }, 18);
  private readonly next = iconButton('Next', SkipForward, { class: 'ghost' });
  private readonly elapsed = h('span', { class: 'time', 'aria-hidden': 'true' }, '0:00');
  private readonly total = h('span', { class: 'time total' }, '0:00');
  private readonly seek = h('input', {
    type: 'range',
    class: 'seek',
    min: 0,
    max: SEEK_STEPS,
    step: 1,
    value: 0,
    'aria-label': 'Seek',
  });
  private readonly rate = h('button', { type: 'button', class: 'ghost text', 'aria-label': 'Playback speed' }, '1×');
  private readonly captions = iconButton('Captions', Captions, { class: 'ghost', 'aria-pressed': 'false' });
  private readonly nowView = iconButton('Now playing view', SquarePlay, { class: 'ghost', 'aria-pressed': 'false' });
  private readonly queue = iconButton('Queue', ListMusic, { class: 'ghost', 'aria-pressed': 'false' });
  private readonly mute = iconButton('Mute', Volume2, { class: 'ghost' });
  private readonly volume = h('input', {
    type: 'range',
    class: 'volume',
    min: 0,
    max: 100,
    step: 1,
    value: 100,
    'aria-label': 'Volume',
  });
  private readonly miniplayer = iconButton('Mini player: keep watching while you browse', PictureInPicture2, {
    class: 'ghost',
  });
  private readonly fullscreen = iconButton('Full screen', Maximize, { class: 'ghost' });

  constructor(private readonly actions: PlayerBarActions) {
    this.element = h(
      'footer',
      { class: 'bar', role: 'region', 'aria-label': 'Player' },
      h('div', { class: 'now' }, this.thumb, h('div', { class: 'meta' }, this.title, this.author)),
      h(
        'div',
        { class: 'center' },
        h('div', { class: 'controls' }, this.prev, this.play, this.next),
        h('div', { class: 'progress' }, this.elapsed, this.seek, this.total),
      ),
      h(
        'div',
        { class: 'side' },
        this.rate,
        this.nowView,
        this.captions,
        this.queue,
        h('div', { class: 'vol' }, this.mute, this.volume),
        this.miniplayer,
        this.fullscreen,
      ),
    );

    this.play.addEventListener('click', () => actions.togglePlay());
    this.miniplayer.addEventListener('click', () => actions.send({ type: 'miniplayer' }));
    this.prev.addEventListener('click', () => actions.send({ type: 'prev' }));
    this.next.addEventListener('click', () => actions.send({ type: 'next' }));
    this.captions.addEventListener('click', () => actions.send({ type: 'captions' }));
    this.fullscreen.addEventListener('click', () => actions.send({ type: 'fullscreen' }));
    this.queue.addEventListener('click', () => actions.toggleQueue());
    this.nowView.addEventListener('click', () => actions.toggleNowView());
    this.title.addEventListener('click', () => {
      if (this.state.videoId) actions.openVideo(this.state.videoId);
    });
    this.rate.addEventListener('click', () => {
      const i = PLAYBACK_RATES.indexOf(this.state.rate as (typeof PLAYBACK_RATES)[number]);
      const nextRate = PLAYBACK_RATES[(i + 1) % PLAYBACK_RATES.length] ?? 1;
      actions.send({ type: 'rate', value: nextRate });
    });
    this.mute.addEventListener('click', () => {
      actions.send({ type: 'mute', muted: !(this.state.muted || this.state.volume === 0) });
    });
    this.volume.addEventListener('input', () => {
      const value = Number(this.volume.value);
      this.paintVolume(value, value === 0);
      actions.send({ type: 'volume', value });
    });

    // Dragging previews the time; the real seek happens once on release.
    this.seek.addEventListener('input', () => {
      this.seeking = true;
      const t = (Number(this.seek.value) / SEEK_STEPS) * this.state.duration;
      this.elapsed.textContent = formatTime(t);
      this.paintSeek(Number(this.seek.value) / SEEK_STEPS, this.state.bufferedEnd / (this.state.duration || 1));
    });
    this.seek.addEventListener('change', () => {
      const t = (Number(this.seek.value) / SEEK_STEPS) * this.state.duration;
      this.seeking = false;
      actions.send({ type: 'seek', time: t });
    });

    this.update(EMPTY_STATE);
  }

  /** Marks which side panel view, if any, is showing. */
  setPanelState(open: boolean, mode: 'now' | 'queue'): void {
    this.queue.setAttribute('aria-pressed', String(open && mode === 'queue'));
    this.nowView.setAttribute('aria-pressed', String(open && mode === 'now'));
  }

  /**
   * @param resumable true when YouTube's player has stopped and the bar shows the
   *   last video, which the play button and title reopen at the saved time.
   */
  update(state: PlayerState, resumable = false): void {
    const prevId = this.state.videoId;
    this.state = state;
    const hasVideo = state.presence === 'ok' && state.videoId !== null;
    const live = hasVideo && !resumable;
    this.element.toggleAttribute('data-idle', !hasVideo);
    this.element.toggleAttribute('data-resume', resumable);
    this.element.toggleAttribute('data-ad', state.isAd);

    // Now playing
    if (hasVideo && state.videoId !== prevId) {
      this.thumb.src = thumbnailUrl(state.videoId as string);
    }
    this.thumb.hidden = !hasVideo;
    this.title.textContent = hasVideo ? state.title : 'Nothing playing';
    this.title.disabled = !hasVideo;
    this.title.setAttribute('aria-label', hasVideo ? `Open ${state.title || 'video'}` : 'Nothing playing');
    this.author.textContent = !hasVideo
      ? 'Pick a video to start'
      : resumable
        ? `Stopped at ${formatTime(state.time)}. Press play to continue.`
        : state.isAd
          ? 'Advertisement'
          : state.author;

    // Transport
    const playing = state.status === 'playing' || state.status === 'buffering';
    setIcon(this.play, playing ? Pause : Play, 18);
    const playLabel = resumable ? `Continue from ${formatTime(state.time)}` : playing ? 'Pause' : 'Play';
    this.play.setAttribute('aria-label', playLabel);
    this.play.title = playLabel;
    this.play.disabled = !hasVideo;
    for (const b of [this.prev, this.next]) b.disabled = !live;
    this.prev.disabled ||= state.isAd;
    this.next.disabled ||= state.isAd;

    // Progress
    const canSeek = live && !state.isAd && !state.isLive && state.duration > 0;
    this.seek.disabled = !canSeek;
    if (!this.seeking) {
      const played = state.duration > 0 ? clamp(state.time / state.duration, 0, 1) : 0;
      const buffered = state.duration > 0 ? clamp(state.bufferedEnd / state.duration, 0, 1) : 0;
      this.seek.value = String(Math.round(played * SEEK_STEPS));
      this.paintSeek(state.isLive ? 1 : played, buffered);
      this.elapsed.textContent = formatTime(state.time);
      this.seek.setAttribute('aria-valuetext', `${formatTime(state.time)} of ${formatTime(state.duration)}`);
    }
    this.total.textContent = state.isAd ? 'Ad' : state.isLive ? 'LIVE' : formatTime(state.duration);
    this.total.toggleAttribute('data-badge', state.isAd || state.isLive);

    // Side controls
    this.rate.textContent = formatRate(state.rate);
    this.rate.disabled = !live || state.isAd;
    this.captions.disabled = !live || !state.captionsAvailable;
    this.captions.setAttribute('aria-pressed', String(state.captionsOn));
    this.miniplayer.disabled = !live || !state.miniplayerAvailable;
    this.fullscreen.disabled = !live;
    // Only a running player reports a real volume. While stopped, keep the last one
    // instead of showing the empty state's default of 100.
    if (live) {
      this.paintVolume(state.volume, state.muted || state.volume === 0);
      if (document.activeElement !== this.volume) this.volume.value = String(Math.round(state.volume));
    }
  }

  private paintSeek(played: number, buffered: number): void {
    this.seek.style.setProperty('--played', `${(played * 100).toFixed(2)}%`);
    this.seek.style.setProperty('--buffered', `${(Math.max(played, buffered) * 100).toFixed(2)}%`);
  }

  private paintVolume(volume: number, muted: boolean): void {
    setIcon(this.mute, muted ? VolumeX : volume < 50 ? Volume1 : Volume2);
    this.mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    this.mute.title = muted ? 'Unmute' : 'Mute';
    this.volume.style.setProperty('--played', `${muted ? 0 : volume}%`);
    this.volume.style.setProperty('--buffered', `${muted ? 0 : volume}%`);
  }
}
