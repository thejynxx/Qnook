import { SHELL_HOST_ID } from '../config';
import type { ChannelInfo, QueueItem } from '../adapters/youtube';
import type { Command, PlayerState } from '../protocol';
import { h } from './dom';
import { PlayerBar } from './player-bar';
import { SidePanel, type PanelMode } from './side-panel';
import shellCss from './shell-styles';

export interface ShellActions {
  send(command: Command): void;
  togglePlay(): void;
  openVideo(videoId: string): void;
  openChannel(path: string): void;
  toggleQueue(): void;
  toggleNowView(): void;
  showQueue(): void;
  closePanel(): void;
}

/**
 * Qnook's own UI: the player bar and the side panel, inside a closed shadow root
 * so YouTube's styles cannot reach it and its styles cannot leak out.
 */
export class Shell {
  private host: HTMLElement | null = null;
  private readonly bar: PlayerBar;
  private readonly panel: SidePanel;
  private readonly root: HTMLElement;

  constructor(actions: ShellActions) {
    this.bar = new PlayerBar({
      send: actions.send,
      togglePlay: actions.togglePlay,
      openVideo: actions.openVideo,
      toggleQueue: actions.toggleQueue,
      toggleNowView: actions.toggleNowView,
    });
    this.panel = new SidePanel({
      openVideo: actions.openVideo,
      openChannel: actions.openChannel,
      showQueue: actions.showQueue,
      close: actions.closePanel,
    });
    this.root = h('div', { class: 'shell' }, this.panel.element, this.bar.element);
    this.panel.element.hidden = true;
  }

  get mounted(): boolean {
    return this.host?.isConnected === true;
  }

  mount(): void {
    if (this.mounted || !document.body) return;
    // Only one shell, even if the content script runs twice after an update.
    document.getElementById(SHELL_HOST_ID)?.remove();
    const host = h('div', { id: SHELL_HOST_ID });
    const shadow = host.attachShadow({ mode: 'closed' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(shellCss);
    shadow.adoptedStyleSheets = [sheet];
    shadow.append(this.root);

    // Keys pressed inside Qnook's controls must not trigger YouTube's shortcuts
    // (arrow keys on the seek bar would otherwise also seek the video).
    for (const type of ['keydown', 'keyup', 'keypress'] as const) {
      shadow.addEventListener(type, (event) => event.stopPropagation());
    }

    document.body.append(host);
    this.host = host;
  }

  unmount(): void {
    this.host?.remove();
    this.host = null;
  }

  setBarVisible(visible: boolean): void {
    this.bar.element.hidden = !visible;
  }

  setPanel(open: boolean, mode: PanelMode): void {
    this.panel.element.hidden = !open;
    this.panel.setMode(mode);
    this.bar.setPanelState(open, mode);
  }

  setChannel(info: ChannelInfo | null): void {
    this.panel.setChannel(info);
  }

  update(state: PlayerState, resumable = false): void {
    this.bar.update(state, resumable);
    this.panel.update(state);
  }

  setQueue(items: readonly QueueItem[]): void {
    this.panel.setQueue(items);
  }
}
