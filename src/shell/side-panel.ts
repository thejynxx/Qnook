import { X } from 'lucide';
import type { ChannelInfo, QueueItem } from '../adapters/youtube';
import { thumbnailUrl } from '../format';
import type { PlayerState } from '../protocol';
import { h, iconButton } from './dom';

export type PanelMode = 'now' | 'queue';

export interface SidePanelActions {
  openVideo(videoId: string): void;
  openChannel(path: string): void;
  showQueue(): void;
  close(): void;
}

function row(videoId: string, title: string, sub: string, extraClass = ''): HTMLButtonElement {
  return h(
    'button',
    { type: 'button', class: `row ${extraClass}`.trim(), 'aria-label': sub ? `${title}, ${sub}` : title },
    h('img', {
      class: 'row-thumb',
      src: thumbnailUrl(videoId),
      alt: '',
      width: 48,
      height: 48,
      loading: 'lazy',
      decoding: 'async',
    }),
    h('span', { class: 'row-text' }, h('span', { class: 'row-title' }, title), h('span', { class: 'row-sub' }, sub)),
  );
}

/**
 * Right-hand column with two views, like a music app's sidebar:
 * "now": the playing video with its channel and description;
 * "queue": what is playing and what comes next.
 */
export class SidePanel {
  readonly element: HTMLElement;
  private mode: PanelMode = 'now';
  private state: PlayerState | null = null;
  private channel: ChannelInfo | null = null;
  private queue: readonly QueueItem[] = [];

  private readonly heading = h('h2', { class: 'tab' }, 'Now playing');
  private readonly nowView = h('div', { class: 'view now-view' });
  private readonly queueView = h('div', { class: 'view queue-view' });
  private readonly queueNow = h('section', { class: 'np', 'aria-label': 'Now playing' });
  private readonly list = h('ol', { class: 'queue' });
  private readonly empty = h(
    'p',
    { class: 'empty' },
    'Open a video and its up-next list appears here, even after you browse away.',
  );
  private nowKey = '';
  private queueKey = '';

  constructor(private readonly actions: SidePanelActions) {
    const close = iconButton('Close side panel', X, { class: 'ghost' }, 18);
    close.addEventListener('click', () => actions.close());
    this.queueView.append(this.queueNow, h('h3', {}, 'Next up'), this.list, this.empty);
    this.element = h(
      'aside',
      { class: 'panel', 'aria-label': 'Side panel' },
      h('header', { class: 'panel-head' }, this.heading, close),
      h('div', { class: 'panel-body' }, this.nowView, this.queueView),
    );
    this.setMode('now');
  }

  setMode(mode: PanelMode): void {
    this.mode = mode;
    this.heading.textContent = mode === 'now' ? 'Now playing' : 'Queue';
    this.nowView.hidden = mode !== 'now';
    this.queueView.hidden = mode !== 'queue';
  }

  update(state: PlayerState): void {
    this.state = state;
    this.renderQueueNow();
    this.renderNow();
  }

  setChannel(info: ChannelInfo | null): void {
    this.channel = info;
    this.renderNow();
  }

  setQueue(items: readonly QueueItem[]): void {
    this.queue = items;
    this.renderNow();
    const key = items.map((i) => i.videoId).join(',');
    if (key === this.queueKey) return;
    this.queueKey = key;
    const rows = items.map((item) => {
      const button = row(item.videoId, item.title, item.channel);
      button.addEventListener('click', () => this.actions.openVideo(item.videoId));
      return h('li', {}, button);
    });
    this.list.replaceChildren(...rows);
    this.empty.hidden = items.length > 0;
  }

  // ---------- Queue view ----------

  private renderQueueNow(): void {
    const s = this.state;
    const id = s && s.presence === 'ok' ? s.videoId : null;
    this.queueNow.hidden = !id;
    if (!s || !id) {
      this.queueNow.replaceChildren();
      return;
    }
    const button = row(id, s.title, s.isAd ? 'Advertisement' : s.author, 'current');
    button.addEventListener('click', () => this.actions.openVideo(id));
    this.queueNow.replaceChildren(h('h3', {}, 'Now playing'), button);
  }

  // ---------- Now playing view ----------

  private renderNow(): void {
    const s = this.state;
    const id = s && s.presence === 'ok' ? s.videoId : null;
    const channel = this.channel && this.channel.videoId === id ? this.channel : null;
    const next = this.queue[0] ?? null;
    const key = JSON.stringify([id, s?.title, s?.author, s?.isAd, channel, next?.videoId]);
    if (key === this.nowKey) return;
    this.nowKey = key;

    if (!s || !id) {
      this.nowView.replaceChildren(
        h('p', { class: 'empty' }, 'Nothing is playing. Pick a video and its channel and details show here.'),
      );
      return;
    }

    const parts: Node[] = [];

    const cover = h('button', { type: 'button', class: 'cover-button', 'aria-label': `Open ${s.title}` },
      h('img', { class: 'cover', src: thumbnailUrl(id), alt: '', decoding: 'async' }),
    );
    cover.addEventListener('click', () => this.actions.openVideo(id));
    parts.push(cover);

    const title = h('button', { type: 'button', class: 'np-title' }, s.title);
    title.addEventListener('click', () => this.actions.openVideo(id));
    const author = s.isAd ? 'Advertisement' : channel?.name || s.author;
    const authorEl = channel?.path
      ? h('button', { type: 'button', class: 'np-author link' }, author)
      : h('div', { class: 'np-author' }, author);
    if (channel?.path) authorEl.addEventListener('click', () => this.actions.openChannel(channel.path as string));
    parts.push(h('div', { class: 'np-head' }, title, authorEl));

    if (!s.isAd) parts.push(this.channelCard(channel, s.author));

    if (channel && (channel.info || channel.description)) {
      parts.push(
        h(
          'section',
          { class: 'card about-video', 'aria-label': 'About this video' },
          h('h3', { class: 'card-label' }, 'About this video'),
          channel.info ? h('p', { class: 'meta-line' }, channel.info) : null,
          channel.description ? h('p', { class: 'desc' }, channel.description) : null,
        ),
      );
    }

    if (next) {
      const open = h('button', { type: 'button', class: 'text-link' }, 'Open queue');
      open.addEventListener('click', () => this.actions.showQueue());
      const nextRow = row(next.videoId, next.title, next.channel);
      nextRow.addEventListener('click', () => this.actions.openVideo(next.videoId));
      parts.push(
        h(
          'section',
          { class: 'card next-card', 'aria-label': 'Next in queue' },
          h('div', { class: 'card-top' }, h('h3', { class: 'card-label' }, 'Next in queue'), open),
          nextRow,
        ),
      );
    }

    this.nowView.replaceChildren(...parts);
  }

  private channelCard(channel: ChannelInfo | null, fallbackName: string): HTMLElement {
    const name = channel?.name || fallbackName || 'This channel';
    const avatar = channel?.avatarUrl
      ? h('img', { class: 'avatar', src: channel.avatarUrl, alt: '', width: 72, height: 72, decoding: 'async' })
      : h('div', { class: 'avatar placeholder', 'aria-hidden': 'true' }, name.slice(0, 1).toUpperCase());
    const card = h(
      'section',
      { class: 'card channel-card', 'aria-label': 'About the channel' },
      h('h3', { class: 'card-label' }, 'About the channel'),
      h(
        'div',
        { class: 'channel-row' },
        avatar,
        h(
          'div',
          { class: 'channel-text' },
          h('div', { class: 'channel-name' }, name),
          channel?.subscribers ? h('div', { class: 'channel-subs' }, channel.subscribers) : null,
        ),
      ),
    );
    if (channel?.path) {
      const view = h('button', { type: 'button', class: 'pill' }, 'View channel');
      view.addEventListener('click', () => this.actions.openChannel(channel.path as string));
      card.append(view);
    } else if (!channel) {
      card.append(h('p', { class: 'hint' }, 'Channel details appear once the video’s page has loaded.'));
    }
    return card;
  }
}
