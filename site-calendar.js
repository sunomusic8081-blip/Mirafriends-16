function localDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
}
function addDays(date, amount) {
  const value = localDay(date);
  value.setDate(value.getDate() + amount);
  return value;
}
function keyOf(date) {
  const d = localDay(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function compareDay(a, b) {
  return localDay(a).getTime() - localDay(b).getTime();
}

/** Gregorian Easter Sunday, calculated locally without a network request. */
export function getGregorianEaster(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day, 12, 0, 0, 0);
}

function makeWindows(year) {
  const easter = getGregorianEaster(year);
  return [
    { key: 'christmas', label: 'Natal', icon: 'christmas', splash: 'christmas', start: new Date(year, 11, 18, 12), end: new Date(year, 11, 24, 12), priority: 4 },
    // The New Year artwork deliberately takes over from Christmas on 25 December.
    { key: 'new-year', label: 'Ano Novo', icon: 'new-year', splash: 'new-year', start: new Date(year, 11, 25, 12), end: new Date(year + 1, 0, 8, 12), priority: 5 },
    { key: 'easter', label: 'Páscoa', icon: 'easter', splash: 'easter', start: addDays(easter, -7), end: addDays(easter, 7), priority: 3 },
    { key: 'birthday', label: 'Aniversário do MiraFriends', icon: 'birthday', splash: 'birthday', start: new Date(year, 10, 20, 12), end: new Date(year, 11, 3, 12), priority: 2 },
  ];
}

const formatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

/**
 * Returns the active annual celebration and the next local-calendar change.
 * Christmas/New Year follow the explicit hand-off rule in the MiraFriends spec.
 */
export function getMiraCalendarState(now = new Date()) {
  const today = localDay(now);
  const year = today.getFullYear();
  const windows = [];
  for (let y = year - 1; y <= year + 2; y += 1) windows.push(...makeWindows(y));

  const active = windows
    .filter(item => compareDay(today, item.start) >= 0 && compareDay(today, item.end) <= 0)
    .sort((a, b) => b.priority - a.priority)[0] || null;

  const changeDates = windows.flatMap(item => [
    { date: item.start, kind: 'start', item },
    { date: addDays(item.end, 1), kind: 'end', item },
  ]).filter(change => compareDay(change.date, today) > 0)
    .sort((a, b) => compareDay(a.date, b.date) || (a.kind === 'start' ? -1 : 1));
  const nextChange = changeDates[0] || null;

  return {
    active,
    activeKey: active?.key || 'standard',
    icon: active?.icon || 'standard',
    splash: active?.splash || 'standard',
    nextChange: nextChange ? {
      date: nextChange.date,
      formatted: formatter.format(nextChange.date),
      kind: nextChange.kind,
      event: nextChange.item.label,
      message: nextChange.kind === 'start'
        ? `${nextChange.item.label} começa em ${formatter.format(nextChange.date)}`
        : `O período de ${nextChange.item.label} termina em ${formatter.format(nextChange.date)}`,
    } : null,
  };
}

export function formatMiraDate(date) {
  return formatter.format(date);
}

export function getMiraCalendarAssetNames(key = 'standard') {
  const safeKey = ['standard', 'christmas', 'easter', 'new-year', 'birthday'].includes(key) ? key : 'standard';
  return {
    icon: `asset-mira-icon-${safeKey}.png`,
    splash: `asset-mira-splash-${safeKey}.jpg`,
  };
}


/** AppMint's launcher-icon bridge. Names must match the four alternate icons
 * configured in the AppMint build wizard; the main icon is always `default`.
 */
export const MIRA_APPMINT_ICON_NAMES = Object.freeze({
  standard: 'default',
  christmas: 'Natal',
  easter: 'Pascoa',
  'new-year': 'AnoNovo',
  birthday: 'Aniversario',
});

const MIRA_APPMINT_ICON_KEYS = Object.keys(MIRA_APPMINT_ICON_NAMES);

function readAppMintIconNames(bridge) {
  if (!bridge || typeof bridge.getAvailableIcons !== 'function') return ['default'];
  const raw = bridge.getAvailableIcons();
  const names = Array.isArray(raw) ? raw : JSON.parse(raw || '["default"]');
  return Array.isArray(names) ? names.filter(name => typeof name === 'string') : ['default'];
}

/** Describes native icon support without pretending a browser can change launcher icons. */
export function getMiraAppMintIconState() {
  const bridge = typeof window !== 'undefined' ? window.WebToApk : null;
  if (!bridge || typeof bridge.getAvailableIcons !== 'function') {
    return { native: false, current: 'default', available: ['default'], missing: MIRA_APPMINT_ICON_KEYS.slice(1), ready: false };
  }
  try {
    const available = readAppMintIconNames(bridge);
    const current = typeof bridge.getAppIcon === 'function' ? bridge.getAppIcon() : 'default';
    const missing = MIRA_APPMINT_ICON_KEYS.slice(1).filter(key => !available.includes(MIRA_APPMINT_ICON_NAMES[key]));
    return {
      native: typeof bridge.setAppIcon === 'function',
      current: typeof current === 'string' ? current : 'default',
      available,
      missing,
      ready: typeof bridge.setAppIcon === 'function' && missing.length === 0,
    };
  } catch {
    return { native: false, current: 'default', available: ['default'], missing: MIRA_APPMINT_ICON_KEYS.slice(1), ready: false, error: true };
  }
}

/**
 * Selects the seasonal launcher icon through AppMint.
 * Returns a status object; `ok` is true only when AppMint confirms the change.
 */
export function applyMiraAppMintIcon(calendarKey = 'standard') {
  const safeKey = MIRA_APPMINT_ICON_KEYS.includes(calendarKey) ? calendarKey : 'standard';
  const name = MIRA_APPMINT_ICON_NAMES[safeKey];
  const bridge = typeof window !== 'undefined' ? window.WebToApk : null;
  if (!bridge || typeof bridge.setAppIcon !== 'function') {
    return { ok: false, reason: 'not-appmint', name, state: getMiraAppMintIconState() };
  }
  try {
    const available = readAppMintIconNames(bridge);
    if (!available.includes(name)) {
      return { ok: false, reason: 'icon-not-configured', name, available, state: getMiraAppMintIconState() };
    }
    const ok = bridge.setAppIcon(name) === true;
    const current = typeof bridge.getAppIcon === 'function' ? bridge.getAppIcon() : (ok ? name : 'default');
    return { ok, reason: ok ? 'applied' : 'appmint-rejected', name, current, available };
  } catch (error) {
    return { ok: false, reason: 'bridge-error', name, error, state: getMiraAppMintIconState() };
  }
}
