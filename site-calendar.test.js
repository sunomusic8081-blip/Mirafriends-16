import test from 'node:test';
import assert from 'node:assert/strict';
import { getGregorianEaster, getMiraCalendarState } from './site-calendar.js';

const localDate = (year, month, day) => new Date(year, month - 1, day, 12);

test('calculates Gregorian Easter dates', () => {
  assert.equal(getGregorianEaster(2024).toDateString(), localDate(2024, 3, 31).toDateString());
  assert.equal(getGregorianEaster(2025).toDateString(), localDate(2025, 4, 20).toDateString());
  assert.equal(getGregorianEaster(2026).toDateString(), localDate(2026, 4, 5).toDateString());
  assert.equal(getGregorianEaster(2027).toDateString(), localDate(2027, 3, 28).toDateString());
});

test('birthday icon runs from 20 November through 3 December inclusive', () => {
  assert.equal(getMiraCalendarState(localDate(2026, 11, 19)).activeKey, 'standard');
  assert.equal(getMiraCalendarState(localDate(2026, 11, 20)).activeKey, 'birthday');
  assert.equal(getMiraCalendarState(localDate(2026, 12, 3)).activeKey, 'birthday');
  assert.equal(getMiraCalendarState(localDate(2026, 12, 4)).activeKey, 'standard');
});

test('Christmas runs 18–24 December; New Year takes over 25 December–8 January', () => {
  assert.equal(getMiraCalendarState(localDate(2026, 12, 17)).activeKey, 'standard');
  assert.equal(getMiraCalendarState(localDate(2026, 12, 18)).activeKey, 'christmas');
  assert.equal(getMiraCalendarState(localDate(2026, 12, 24)).activeKey, 'christmas');
  assert.equal(getMiraCalendarState(localDate(2026, 12, 25)).activeKey, 'new-year');
  assert.equal(getMiraCalendarState(localDate(2027, 1, 1)).activeKey, 'new-year');
  assert.equal(getMiraCalendarState(localDate(2027, 1, 8)).activeKey, 'new-year');
  assert.equal(getMiraCalendarState(localDate(2027, 1, 9)).activeKey, 'standard');
});

test('Easter icon activates seven days before and ends seven days after', () => {
  assert.equal(getMiraCalendarState(localDate(2026, 3, 29)).activeKey, 'easter');
  assert.equal(getMiraCalendarState(localDate(2026, 4, 12)).activeKey, 'easter');
  assert.equal(getMiraCalendarState(localDate(2026, 4, 13)).activeKey, 'standard');
});

test('next change is computed using the local device calendar', () => {
  const result = getMiraCalendarState(localDate(2026, 12, 8));
  assert.equal(result.nextChange.formatted, '18/12/2026');
  assert.equal(result.nextChange.kind, 'start');
});

test('AppMint launcher bridge maps the five scheduled icons to documented names', async () => {
  const { MIRA_APPMINT_ICON_NAMES, getMiraAppMintIconState, applyMiraAppMintIcon } = await import('./site-calendar.js');
  assert.deepEqual(MIRA_APPMINT_ICON_NAMES, {
    standard: 'default', christmas: 'Natal', easter: 'Pascoa', 'new-year': 'AnoNovo', birthday: 'Aniversario',
  });
  const previousWindow = globalThis.window;
  let current = 'default';
  const calls = [];
  globalThis.window = { WebToApk: {
    getAvailableIcons: () => JSON.stringify(['default', 'Natal', 'Pascoa', 'AnoNovo', 'Aniversario']),
    getAppIcon: () => current,
    setAppIcon: name => { calls.push(name); current = name; return true; },
  } };
  try {
    const state = getMiraAppMintIconState();
    assert.equal(state.native, true);
    assert.equal(state.ready, true);
    assert.deepEqual(state.missing, []);
    const changed = applyMiraAppMintIcon('new-year');
    assert.equal(changed.ok, true);
    assert.equal(current, 'AnoNovo');
    assert.deepEqual(calls, ['AnoNovo']);
    assert.equal(applyMiraAppMintIcon('standard').ok, true);
    assert.equal(current, 'default');
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

test('AppMint icon bridge never pretends a missing seasonal icon was changed', async () => {
  const { getMiraAppMintIconState, applyMiraAppMintIcon } = await import('./site-calendar.js');
  const previousWindow = globalThis.window;
  let changeCalls = 0;
  globalThis.window = { WebToApk: {
    getAvailableIcons: () => '["default","Natal"]',
    getAppIcon: () => 'default',
    setAppIcon: () => { changeCalls += 1; return true; },
  } };
  try {
    const state = getMiraAppMintIconState();
    assert.equal(state.native, true);
    assert.deepEqual(state.missing, ['easter', 'new-year', 'birthday']);
    const changed = applyMiraAppMintIcon('easter');
    assert.equal(changed.ok, false);
    assert.equal(changed.reason, 'icon-not-configured');
    assert.equal(changeCalls, 0);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
