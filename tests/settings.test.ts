import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  SETTINGS_SCHEMA,
  loadSettings,
  migrateSettings,
  saveSettings,
  type SettingsStore,
} from '../src/settings';

function memoryStore(initial: Record<string, unknown> = {}): SettingsStore & { data: Record<string, unknown> } {
  const data = { ...initial };
  return {
    data,
    async get(key) {
      return key in data ? { [key]: data[key] } : {};
    },
    async set(items) {
      Object.assign(data, items);
    },
  };
}

describe('migrateSettings', () => {
  it('returns defaults for missing or unreadable data', () => {
    for (const raw of [undefined, null, 42, 'on', [], () => 1]) {
      expect(migrateSettings(raw)).toEqual(DEFAULT_SETTINGS);
    }
  });

  it('keeps valid fields', () => {
    const saved = { schema: SETTINGS_SCHEMA, enabled: false, skin: 'dusk-1', queuePanel: 'hidden', cardShape: 'wide', accent: '#a78bfa' };
    expect(migrateSettings(saved)).toEqual(saved);
  });

  it('replaces bad fields one by one', () => {
    const result = migrateSettings({ schema: SETTINGS_SCHEMA, enabled: 'yes', skin: 'neon-9', queuePanel: 'hidden' });
    expect(result).toEqual({ ...DEFAULT_SETTINGS, queuePanel: 'hidden' });
  });

  it('falls back to defaults for settings from a newer version', () => {
    expect(migrateSettings({ schema: SETTINGS_SCHEMA + 1, enabled: false })).toEqual(DEFAULT_SETTINGS);
  });

  it('upgrades settings with no schema number', () => {
    expect(migrateSettings({ enabled: false })).toEqual({ ...DEFAULT_SETTINGS, enabled: false });
  });

  it('upgrades 0.1 settings (schema 1) to schema 2', () => {
    const v1 = { schema: 1, enabled: false, skin: 'dusk-1', queuePanel: 'hidden' };
    expect(migrateSettings(v1)).toEqual({
      schema: SETTINGS_SCHEMA,
      enabled: false,
      skin: 'grove-1',
      queuePanel: 'hidden',
      cardShape: 'square',
      accent: 'theme',
    });
  });

  it('upgrades 0.3 settings (schema 2) to schema 3, keeping every choice', () => {
    const v2 = { schema: 2, enabled: true, skin: 'dusk-1', queuePanel: 'auto', cardShape: 'wide' };
    expect(migrateSettings(v2)).toEqual({ ...v2, schema: 3, accent: 'theme' });
  });

  it('accepts only lowercase six-digit hex accents', () => {
    const base = { schema: SETTINGS_SCHEMA, enabled: true, skin: 'grove-1', queuePanel: 'auto', cardShape: 'square' };
    expect(migrateSettings({ ...base, accent: '#ff5c8a' }).accent).toBe('#ff5c8a');
    for (const bad of ['red', '#FFF', 'url(x)', '#12345g', 42]) {
      expect(migrateSettings({ ...base, accent: bad }).accent).toBe('theme');
    }
  });

  it('never returns the default object itself', () => {
    const result = migrateSettings(undefined);
    result.enabled = false;
    expect(DEFAULT_SETTINGS.enabled).toBe(true);
  });
});

describe('loadSettings and saveSettings', () => {
  it('round-trips through storage', async () => {
    const store = memoryStore();
    await saveSettings(store, { ...DEFAULT_SETTINGS, queuePanel: 'hidden' });
    expect(await loadSettings(store)).toEqual({ ...DEFAULT_SETTINGS, queuePanel: 'hidden' });
  });

  it('uses defaults when storage throws', async () => {
    const store: SettingsStore = {
      get: () => Promise.reject(new Error('quota')),
      set: () => Promise.resolve(),
    };
    expect(await loadSettings(store)).toEqual(DEFAULT_SETTINGS);
  });

  it('cleans invalid data before saving', async () => {
    const store = memoryStore();
    await saveSettings(store, { ...DEFAULT_SETTINGS, skin: 'nope' as never });
    expect(store.data[SETTINGS_KEY]).toEqual(DEFAULT_SETTINGS);
  });
});
