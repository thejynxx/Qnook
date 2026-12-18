// Colour maths for custom accent colours. Pure functions, unit-tested.
import type { Skin } from './skins';

export type Rgb = readonly [number, number, number];

const HEX = /^#[0-9a-f]{6}$/;

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX.test(value);
}

/** Accepts "#abc", "#AABBCC" or "aabbcc"; returns "#aabbcc" or null. */
export function normalizeHex(value: string): string | null {
  let v = value.trim().toLowerCase();
  if (!v.startsWith('#')) v = `#${v}`;
  if (/^#[0-9a-f]{3}$/.test(v)) v = `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  return HEX.test(v) ? v : null;
}

export function parseHex(hex: string): Rgb {
  const v = normalizeHex(hex) ?? '#000000';
  return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];
}

export function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;
}

/** WCAG relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Mixes a toward b by t (0 = a, 1 = b). */
export function mix(a: string, b: string, t: number): string {
  const x = parseHex(a);
  const y = parseHex(b);
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}

/** Black or white, whichever reads better on the colour. */
export function onColor(hex: string): string {
  return contrast(hex, '#000000') >= contrast(hex, '#ffffff') ? '#000000' : '#ffffff';
}

/**
 * The colour itself if it reaches the contrast target on every background, else
 * the nearest version of it mixed toward white (dark themes) or black (light themes).
 */
export function readableOn(hex: string, backgrounds: readonly string[], scheme: 'dark' | 'light', target = 4.5): string {
  const toward = scheme === 'dark' ? '#ffffff' : '#000000';
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const candidate = mix(hex, toward, t);
    if (backgrounds.every((bg) => contrast(candidate, bg) >= target)) return candidate;
  }
  return toward;
}

export function playIconUrl(fill: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path fill='${fill}' d='M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** CSS custom properties that apply a custom accent colour to a theme. */
export function accentTokens(hex: string, skin: Skin): Record<string, string> {
  const accent = normalizeHex(hex) ?? skin.colors.accent;
  const on = onColor(accent);
  const [r, g, b] = parseHex(accent);
  const tokens: Record<string, string> = {
    '--qn-accent': accent,
    '--qn-accent-hover': mix(accent, skin.scheme === 'dark' ? '#ffffff' : '#000000', 0.15),
    '--qn-on-accent': on,
    '--qn-accent-text': readableOn(accent, [skin.colors.panel, skin.colors.raised], skin.scheme),
    '--qn-glow': `rgb(${r} ${g} ${b} / ${skin.scheme === 'dark' ? 0.16 : 0.1})`,
    '--qn-play-icon': playIconUrl(on),
  };
  if (skin.playFollowsAccent) {
    tokens['--qn-play-bg'] = accent;
    tokens['--qn-play-fg'] = on;
  }
  return tokens;
}
