/**
 * Reads and writes the player's profile on the device.
 * Storage is passed in, so the recovery rules can be tested without a phone.
 */
import { hydrate, type ProgressState } from './progress.ts';

export const STORAGE_KEY = 'hangul-quest/progress/v1';
/** Copy of the last profile that loaded correctly, used if the main one is damaged. */
export const BACKUP_KEY = 'hangul-quest/progress/v1/backup';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface LoadResult {
  /** The saved profile, or null for a new player. */
  state: ProgressState | null;
  /** False when the phone could not read storage: saving now could overwrite a good profile. */
  canSave: boolean;
}

function parse(json: string | null): ProgressState | null {
  if (!json) return null;
  try {
    const raw: unknown = JSON.parse(json);
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? hydrate(raw) : null;
  } catch {
    return null;
  }
}

async function read(store: KeyValueStore, key: string): Promise<string | null> {
  try {
    return await store.getItem(key);
  } catch {
    return store.getItem(key); // one retry; a second failure is reported to the caller
  }
}

export async function loadProfile(store: KeyValueStore): Promise<LoadResult> {
  try {
    const json = await read(store, STORAGE_KEY);
    const main = parse(json);
    if (main && json) {
      await store.setItem(BACKUP_KEY, json).catch(() => {});
      return { state: main, canSave: true };
    }
    return { state: parse(await read(store, BACKUP_KEY)), canSave: true };
  } catch {
    return { state: null, canSave: false };
  }
}

export function saveProfile(store: KeyValueStore, state: ProgressState): Promise<void> {
  return store.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function clearProfile(store: KeyValueStore): Promise<void> {
  await store.removeItem(BACKUP_KEY);
  await store.removeItem(STORAGE_KEY);
}
