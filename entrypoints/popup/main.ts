import './style.css';
import { browser } from 'wxt/browser';
import { normalizeHex, onColor } from '../../src/colors';
import { loadSettings, saveSettings, type Settings } from '../../src/settings';
import { ACCENT_PRESETS, SKINS, getSkin, type Skin } from '../../src/skins';

const PLAIN = 'plain';
const CUSTOM_SAVE_DELAY_MS = 150;

function el<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Popup element #${id} is missing`);
  return found as T;
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** A theme choice: a small picture of its frame, panel and accent, with its name. */
function themeCard(skin: Skin): HTMLLabelElement {
  const label = make('label', 'theme-card');
  const input = make('input');
  input.type = 'radio';
  input.name = 'skin';
  input.value = skin.id;
  const preview = make('span', 'preview');
  preview.setAttribute('aria-hidden', 'true');
  preview.style.setProperty('--p-bg', skin.colors.bg);
  preview.style.setProperty('--p-panel', skin.colors.panel);
  preview.style.setProperty('--p-raised', skin.colors.raised);
  preview.style.setProperty('--p-text', skin.colors.text);
  preview.style.setProperty('--p-accent', skin.colors.accent);
  preview.append(make('span', 'p-side'), make('span', 'p-main'), make('span', 'p-dot'));
  const name = make('span', 'theme-name', skin.name);
  label.title = skin.description;
  label.append(input, preview, name);
  return label;
}

function swatch(value: string, color: string, name: string): HTMLLabelElement {
  const label = make('label', 'swatch');
  label.title = name;
  const input = make('input');
  input.type = 'radio';
  input.name = 'accent';
  input.value = value;
  input.setAttribute('aria-label', name);
  const dot = make('span', 'dot');
  dot.style.setProperty('--c', color);
  dot.style.setProperty('--on', onColor(color));
  label.append(input, dot);
  return label;
}

async function main(): Promise<void> {
  const store = browser.storage.local;
  let settings = await loadSettings(store);

  const enabled = el<HTMLInputElement>('enabled');
  const enabledHint = el<HTMLElement>('enabled-hint');
  const themes = el<HTMLElement>('themes');
  const swatches = el<HTMLElement>('swatches');
  const accentName = el<HTMLElement>('accent-name');
  const status = el<HTMLElement>('status');
  el<HTMLElement>('version').textContent = `Version ${browser.runtime.getManifest().version}`;

  for (const skin of SKINS) themes.append(themeCard(skin));

  // Accent swatches: the theme's own, the presets, and a custom picker.
  const themeSwatch = swatch('theme', getSkin(settings.skin).colors.accent, 'Theme default');
  themeSwatch.classList.add('theme-default');
  swatches.append(themeSwatch);
  for (const p of ACCENT_PRESETS) swatches.append(swatch(p.hex, p.hex, p.name));
  const custom = make('label', 'swatch custom');
  custom.title = 'Custom colour';
  const customRadio = make('input');
  customRadio.type = 'radio';
  customRadio.name = 'accent';
  customRadio.value = 'custom';
  customRadio.setAttribute('aria-label', 'Custom colour');
  const picker = make('input', 'picker');
  picker.type = 'color';
  picker.setAttribute('aria-label', 'Pick a custom accent colour');
  custom.append(customRadio, picker);
  swatches.append(custom);

  const presetHexes = new Set<string>(ACCENT_PRESETS.map((p) => p.hex));

  const paint = (s: Settings) => {
    const skin = getSkin(s.skin);
    enabled.checked = s.enabled;
    enabledHint.textContent = s.enabled ? 'On' : 'Off: YouTube looks normal';
    const skinValue = s.enabled ? s.skin : PLAIN;
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name="skin"]')) {
      input.checked = input.value === skinValue;
    }
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name="queuePanel"]')) {
      input.checked = input.value === s.queuePanel;
    }
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name="cardShape"]')) {
      input.checked = input.value === s.cardShape;
    }

    // Accent
    const themeDot = themeSwatch.querySelector<HTMLElement>('.dot');
    themeDot?.style.setProperty('--c', skin.colors.accent);
    themeDot?.style.setProperty('--on', onColor(skin.colors.accent));
    const isCustom = s.accent !== 'theme' && !presetHexes.has(s.accent);
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name="accent"]')) {
      input.checked = isCustom ? input.value === 'custom' : input.value === s.accent;
    }
    if (s.accent !== 'theme') picker.value = s.accent;
    else picker.value = skin.colors.accent;
    const preset = ACCENT_PRESETS.find((p) => p.hex === s.accent);
    accentName.textContent =
      s.accent === 'theme'
        ? `${skin.name}'s own accent`
        : preset
          ? preset.name
          : `Custom ${s.accent.toUpperCase()}`;

    // The popup itself previews the chosen accent.
    const accent = s.accent === 'theme' ? skin.colors.accent : s.accent;
    document.documentElement.style.setProperty('--qn-accent', accent);
    document.documentElement.style.setProperty('--qn-on-accent', onColor(accent));
  };

  const update = async (change: Partial<Settings>) => {
    settings = { ...settings, ...change };
    paint(settings);
    try {
      await saveSettings(store, settings);
      status.textContent = 'Saved. Open YouTube tabs update straight away.';
    } catch {
      status.textContent = 'Could not save. Try again.';
    }
  };

  enabled.addEventListener('change', () => void update({ enabled: enabled.checked }));
  for (const input of document.querySelectorAll<HTMLInputElement>('input[name="skin"]')) {
    input.addEventListener('change', () => {
      if (input.value === PLAIN) void update({ enabled: false });
      else void update({ enabled: true, skin: input.value as Settings['skin'] });
    });
  }
  for (const input of document.querySelectorAll<HTMLInputElement>('input[name="accent"]')) {
    input.addEventListener('change', () => {
      if (input.value === 'custom') {
        const hex = normalizeHex(picker.value);
        if (hex) void update({ accent: hex });
        picker.click();
      } else void update({ accent: input.value });
    });
  }
  // Live preview while dragging in the colour picker, saved after a short pause.
  let timer = 0;
  picker.addEventListener('input', () => {
    customRadio.checked = true;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const hex = normalizeHex(picker.value);
      if (hex) void update({ accent: hex });
    }, CUSTOM_SAVE_DELAY_MS);
  });
  for (const input of document.querySelectorAll<HTMLInputElement>('input[name="queuePanel"]')) {
    input.addEventListener('change', () => void update({ queuePanel: input.value as Settings['queuePanel'] }));
  }
  for (const input of document.querySelectorAll<HTMLInputElement>('input[name="cardShape"]')) {
    input.addEventListener('change', () => void update({ cardShape: input.value as Settings['cardShape'] }));
  }

  paint(settings);
}

void main();
