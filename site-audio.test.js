import test from 'node:test';
import assert from 'node:assert/strict';
import { MIRA_SOUND_PACKS, getMiraSoundSettings, playMiraSound } from './site-audio.js';

test('offers five selectable, local sound packs', () => {
  assert.deepEqual(MIRA_SOUND_PACKS.map(pack => pack.id), ['magic','cyber','soft','playful','classic']);
});

test('sound settings have independent controls for the requested action groups', () => {
  const settings = getMiraSoundSettings();
  for (const key of ['master','pack','splashPack','splash','navigation','messages','likes','interactions','notifications','volumes','styles']) {
    assert.ok(Object.hasOwn(settings, key), `setting missing: ${key}`);
  }
  for (const key of ['splash','navigation','messages','likes','interactions','notifications']) {
    assert.ok(Object.hasOwn(settings.volumes, key), `volume missing: ${key}`);
  }
});

test('does not attempt playback when all sounds are muted', () => {
  assert.equal(playMiraSound('interactions', { settings: { master: false } }), false);
});


test('respects the existing DM and notification sound switches too', () => {
  const original = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => JSON.stringify({ dm: { sounds: false }, notifications: { sounds: false } }) };
  try {
    assert.equal(playMiraSound('messages'), false);
    assert.equal(playMiraSound('notifications'), false);
  } finally {
    if (original === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = original;
  }
});
