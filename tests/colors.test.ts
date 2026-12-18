import { describe, expect, it } from 'vitest';
import { accentTokens, contrast, isHexColor, mix, normalizeHex, onColor, readableOn } from '../src/colors';
import { ACCENT_PRESETS, SKINS, getSkin } from '../src/skins';

describe('colour maths', () => {
  it('normalises hex input', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex('2EDB7F')).toBe('#2edb7f');
    expect(normalizeHex('blue')).toBeNull();
    expect(isHexColor('#2edb7f')).toBe(true);
    expect(isHexColor('#2EDB7F')).toBe(false);
  });

  it('computes WCAG contrast', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(contrast('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it('mixes colours', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  });

  it('picks black or white text for a fill', () => {
    expect(onColor('#2edb7f')).toBe('#000000');
    expect(onColor('#15803d')).toBe('#ffffff');
  });

  it('lightens or darkens an accent until it is readable', () => {
    const dark = readableOn('#1a237e', ['#121212', '#1f1f1f'], 'dark');
    expect(contrast(dark, '#121212')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark, '#1f1f1f')).toBeGreaterThanOrEqual(4.5);
    const light = readableOn('#f5d547', ['#ffffff', '#f3f3f5'], 'light');
    expect(contrast(light, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(readableOn('#2edb7f', ['#121212'], 'dark')).toBe('#2edb7f');
  });
});

describe('accentTokens', () => {
  it('keeps text readable for every preset on every theme', () => {
    for (const skin of SKINS) {
      for (const preset of ACCENT_PRESETS) {
        const t = accentTokens(preset.hex, skin);
        const text = t['--qn-accent-text'] as string;
        expect(contrast(text, skin.colors.panel), `${preset.name} on ${skin.name}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t['--qn-on-accent'] as string, preset.hex)).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('moves the play button to the accent only on themes that do so', () => {
    expect(accentTokens('#ff5c8a', getSkin('grove-1'))['--qn-play-bg']).toBeUndefined();
    expect(accentTokens('#ff5c8a', getSkin('midnight-1'))['--qn-play-bg']).toBe('#ff5c8a');
  });

  it('never puts anything but a colour into the play icon', () => {
    const icon = accentTokens('#ff5c8a', getSkin('grove-1'))['--qn-play-icon'] as string;
    expect(icon.startsWith('url("data:image/svg+xml,')).toBe(true);
    expect(icon).toContain(encodeURIComponent("fill='#000000'"));
  });
});
