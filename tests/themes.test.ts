// tokens.css is what the page uses; src/skins.ts repeats a few colours for the popup
// and the accent maths. This test keeps the two in step.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrast } from '../src/colors';
import { SKINS } from '../src/skins';

const css = readFileSync(resolve(__dirname, '../src/theme/tokens.css'), 'utf8');

function block(id: string): Record<string, string> {
  const start = css.indexOf(`html[data-qnook][data-qnook-skin='${id}'] {`);
  if (start < 0) return {};
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/(--qn-[\w-]+):\s*([^;]+);/g)) out[m[1] as string] = (m[2] as string).trim();
  return out;
}

describe('themes', () => {
  it.each(SKINS.map((s) => [s.id, s] as const))('%s matches its tokens.css block', (id, skin) => {
    const t = block(id);
    expect(t['--qn-scheme']).toBe(skin.scheme);
    expect(t['--qn-bg']).toBe(skin.colors.bg);
    expect(t['--qn-panel']).toBe(skin.colors.panel);
    expect(t['--qn-raised']).toBe(skin.colors.raised);
    expect(t['--qn-text']).toBe(skin.colors.text);
    expect(t['--qn-accent']).toBe(skin.colors.accent);
  });

  it.each(SKINS.map((s) => [s.id] as const))('%s meets contrast targets', (id) => {
    const t = block(id);
    const get = (k: string) => t[k] as string;
    expect(contrast(get('--qn-text'), get('--qn-panel'))).toBeGreaterThanOrEqual(7);
    expect(contrast(get('--qn-text-2'), get('--qn-panel'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(get('--qn-accent-text'), get('--qn-panel'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(get('--qn-accent-text'), get('--qn-raised'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(get('--qn-on-accent'), get('--qn-accent'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(get('--qn-play-fg'), get('--qn-play-bg'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(get('--qn-chip-on-fg'), get('--qn-chip-on-bg'))).toBeGreaterThanOrEqual(4.5);
  });
});
