import { isHexColor } from './colors';
import { DEFAULT_SKIN, isSkinId, type SkinId } from './skins';

export const SETTINGS_KEY = 'qnook.settings';
export const SETTINGS_SCHEMA = 3;

export type QueuePanelMode = 'auto' | 'hidden';
/** square = cropped like album covers; wide = YouTube's full 16:9 thumbnail. */
export type CardShape = 'square' | 'wide';
/** 'theme' = the theme's own accent; otherwise a colour like '#2edb7f'. */
export type AccentChoice = 'theme' | string;

export interface Settings {
  schema: typeof SETTINGS_SCHEMA;
  /** false = plain YouTube, with every Qnook change removed. */
  enabled: boolean;
  skin: SkinId;
  queuePanel: QueuePanelMode;
  cardShape: CardShape;
  accent: AccentChoice;
}

export const DEFAULT_SETTINGS: Settings = {
  schema: SETTINGS_SCHEMA,
  enabled: true,
  skin: DEFAULT_SKIN,
  queuePanel: 'auto',
  cardShape: 'square',
  accent: 'theme',
};

type Raw = Record<string, unknown>;

/**
 * Upgrades from older schemas, keyed by the schema they start from.
 * Each step must return an object in the next schema. Add a step and a test
 * whenever SETTINGS_SCHEMA goes up; never edit an existing step.
 */
const MIGRATIONS: Record<number, (old: Raw) => Raw> = {
  // 0.1 -> 0.2: adds card shape. 0.1 had only the Dusk skin, so nobody chose it on
  // purpose; move them to the new default and keep Dusk one click away in the popup.
  1: (old) => ({
    ...old,
    schema: 2,
    skin: old.skin === 'dusk-1' ? 'grove-1' : old.skin,
    cardShape: 'square',
  }),
  // 0.3 -> 0.4: adds the accent colour choice, starting with the theme's own.
  2: (old) => ({ ...old, schema: 3, accent: 'theme' }),
};

function isRecord(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Turns whatever is in storage into valid settings. It never throws:
 * unreadable or newer-than-known data falls back to defaults, and bad fields
 * fall back one by one.
 */
export function migrateSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS };

  let data: Raw = raw;
  let schema = typeof data.schema === 'number' ? data.schema : 0;
  if (schema > SETTINGS_SCHEMA) return { ...DEFAULT_SETTINGS };

  while (schema < SETTINGS_SCHEMA) {
    const step = MIGRATIONS[schema];
    if (!step) {
      // No path from this schema: keep the fields that still validate.
      break;
    }
    data = step(data);
    schema += 1;
  }

  return {
    schema: SETTINGS_SCHEMA,
    enabled: typeof data.enabled === 'boolean' ? data.enabled : DEFAULT_SETTINGS.enabled,
    skin: isSkinId(data.skin) ? data.skin : DEFAULT_SETTINGS.skin,
    queuePanel:
      data.queuePanel === 'auto' || data.queuePanel === 'hidden'
        ? data.queuePanel
        : DEFAULT_SETTINGS.queuePanel,
    cardShape: data.cardShape === 'square' || data.cardShape === 'wide' ? data.cardShape : DEFAULT_SETTINGS.cardShape,
    accent: data.accent === 'theme' || isHexColor(data.accent) ? (data.accent as AccentChoice) : DEFAULT_SETTINGS.accent,
  };
}

/** The slice of the extension storage API this module needs, so tests can fake it. */
export interface SettingsStore {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

export async function loadSettings(store: SettingsStore): Promise<Settings> {
  try {
    const items = await store.get(SETTINGS_KEY);
    return migrateSettings(items[SETTINGS_KEY]);
  } catch (error) {
    console.warn('[Qnook] Could not read settings; using defaults.', error);
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(store: SettingsStore, settings: Settings): Promise<void> {
  await store.set({ [SETTINGS_KEY]: migrateSettings(settings) });
}
