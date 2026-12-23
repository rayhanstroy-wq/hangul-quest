import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialProgress, recordWordBuilt } from '../progress.ts';
import { BACKUP_KEY, clearProfile, loadProfile, saveProfile, STORAGE_KEY, type KeyValueStore } from '../storage.ts';

function memoryStore(data: Record<string, string> = {}) {
  const store: KeyValueStore = {
    getItem: async (k) => data[k] ?? null,
    setItem: async (k, v) => void (data[k] = v),
    removeItem: async (k) => void delete data[k],
  };
  return { data, store };
}

const played = { ...recordWordBuilt(initialProgress(), 'hangeul', 0).state, onboarded: true, name: 'Mina', goal: 'work' as const };

test('the whole profile survives closing and reopening the app', async () => {
  const { store } = memoryStore();
  await saveProfile(store, played);
  assert.deepEqual(await loadProfile(store), { state: played, canSave: true });
});

test('a new player has no profile', async () => {
  assert.deepEqual(await loadProfile(memoryStore().store), { state: null, canSave: true });
});

test('a damaged profile is restored from the backup copy', async () => {
  const { store, data } = memoryStore();
  await saveProfile(store, played);
  await loadProfile(store); // writes the backup
  for (const bad of ['{"name":"Mi', 'null', '[]']) {
    data[STORAGE_KEY] = bad;
    assert.deepEqual((await loadProfile(store)).state, played);
  }
});

test('when storage cannot be read, saving is blocked so nothing is overwritten', async () => {
  const { store } = memoryStore();
  store.getItem = async () => {
    throw new Error('locked');
  };
  assert.deepEqual(await loadProfile(store), { state: null, canSave: false });
});

test('one failed read is retried', async () => {
  const { store } = memoryStore({ [STORAGE_KEY]: JSON.stringify(played) });
  const real = store.getItem;
  let calls = 0;
  store.getItem = async (k) => {
    if (++calls === 1) throw new Error('busy');
    return real(k);
  };
  assert.deepEqual((await loadProfile(store)).state, played);
});

test('reset removes the profile and its backup', async () => {
  const { store, data } = memoryStore();
  await saveProfile(store, played);
  await loadProfile(store);
  assert.ok(data[BACKUP_KEY]);
  await clearProfile(store);
  assert.deepEqual(data, {});
});
