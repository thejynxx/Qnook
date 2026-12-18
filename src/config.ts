// Names Qnook writes into the page. Every theme rule is scoped under ROOT_ATTR,
// so removing that one attribute removes the whole skin.
export const ROOT_ATTR = 'data-qnook';
export const SKIN_ATTR = 'data-qnook-skin';
export const PAGE_ATTR = 'data-qnook-page';
export const BAR_ATTR = 'data-qnook-bar';
export const PANEL_ATTR = 'data-qnook-panel';
export const FULLSCREEN_ATTR = 'data-qnook-fs';
export const CARDS_ATTR = 'data-qnook-cards';
/** On watch pages: 'playlist' when a playlist is open, else 'video'. */
export const WATCH_ATTR = 'data-qnook-watch';
export const SHELL_HOST_ID = 'qnook-shell';

/** Window width below which the side panel stays closed unless the user opens it. */
export const PANEL_AUTO_MIN_WIDTH = 1200;

/** Longest queue the panel keeps. */
export const QUEUE_LIMIT = 20;
