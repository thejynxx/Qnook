// Themes ship inside the package. Their CSS tokens live in src/theme/tokens.css;
// the few colours repeated here are for the popup's previews and the accent
// maths, and tests/themes.test.ts checks that both files agree.
// A big redesign becomes a new entry (a new id), and the old entry stays so
// users can go back to it.

export type ColorScheme = 'dark' | 'light';

export interface Skin {
  id: string;
  name: string;
  version: string;
  description: string;
  scheme: ColorScheme;
  colors: {
    bg: string;
    panel: string;
    raised: string;
    text: string;
    accent: string;
  };
  /** true: the round play button takes the accent colour; false: it keeps the theme's own (white or black). */
  playFollowsAccent: boolean;
}

export const SKINS = [
  {
    id: 'grove-1',
    name: 'Grove',
    version: '1.0.0',
    description: 'Black and charcoal, green accent, white play button.',
    scheme: 'dark',
    colors: { bg: '#000000', panel: '#121212', raised: '#1f1f1f', text: '#ffffff', accent: '#2edb7f' },
    playFollowsAccent: false,
  },
  {
    id: 'midnight-1',
    name: 'Midnight',
    version: '1.0.0',
    description: 'Deep navy panels with a sky-blue accent.',
    scheme: 'dark',
    colors: { bg: '#05070d', panel: '#0d1320', raised: '#162033', text: '#eef2fb', accent: '#5b9dff' },
    playFollowsAccent: true,
  },
  {
    id: 'velvet-1',
    name: 'Velvet',
    version: '1.0.0',
    description: 'Dark plum panels with a pink accent.',
    scheme: 'dark',
    colors: { bg: '#0b0608', panel: '#160d12', raised: '#21141b', text: '#fbf0f4', accent: '#ff5c8a' },
    playFollowsAccent: true,
  },
  {
    id: 'dusk-1',
    name: 'Dusk',
    version: '1.0.0',
    description: 'The 0.1 look: warm near-black with an amber accent.',
    scheme: 'dark',
    colors: { bg: '#0a0a0c', panel: '#141417', raised: '#1d1d22', text: '#f3efe7', accent: '#ffb454' },
    playFollowsAccent: true,
  },
  {
    id: 'daylight-1',
    name: 'Daylight',
    version: '1.0.0',
    description: 'Light grey and white panels with a green accent.',
    scheme: 'light',
    colors: { bg: '#e9e9ec', panel: '#ffffff', raised: '#f3f3f5', text: '#121212', accent: '#15803d' },
    playFollowsAccent: false,
  },
] as const satisfies readonly Skin[];

export type SkinId = (typeof SKINS)[number]['id'];

export const DEFAULT_SKIN: SkinId = 'grove-1';

export function isSkinId(value: unknown): value is SkinId {
  return typeof value === 'string' && SKINS.some((s) => s.id === value);
}

export function getSkin(id: SkinId): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}

/** Preset accent colours offered in the popup, besides the theme's own and a custom one. */
export const ACCENT_PRESETS = [
  { name: 'Green', hex: '#2edb7f' },
  { name: 'Amber', hex: '#ffb454' },
  { name: 'Sky', hex: '#5b9dff' },
  { name: 'Violet', hex: '#a78bfa' },
  { name: 'Pink', hex: '#ff5c8a' },
  { name: 'Coral', hex: '#ff7a59' },
  { name: 'Teal', hex: '#2dd4bf' },
  { name: 'Lemon', hex: '#f5d547' },
] as const;
