/** AppMint native notification bridge. Safe no-op in ordinary browsers/PWAs. */

export function setAppMintPushUser(userId) {
  if (typeof window === 'undefined') return false;
  const bridge = window.AppMint || window.WebToApk;
  if (!bridge?.setPushUser) return false;
  try { bridge.setPushUser(userId ? String(userId) : ''); return true; }
  catch { return false; }
}

export function getAppMintPushInbox() {
  if (typeof window === 'undefined' || !window.WebToApk?.getPushInbox) return [];
  try {
    const value = JSON.parse(window.WebToApk.getPushInbox() || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

export function markAppMintPushRead(id = '') {
  if (typeof window === 'undefined' || !window.WebToApk?.markPushRead) return false;
  try { window.WebToApk.markPushRead(String(id)); return true; }
  catch { return false; }
}

export function getAppMintBridge() {
  if (typeof window === 'undefined') return null;
  return window.AppMint || window.appmint || null;
}

export async function getAppMintNotificationState() {
  const bridge = getAppMintBridge();
  if (!bridge?.getNotificationState) return 'unavailable';
  try { return await bridge.getNotificationState(); }
  catch { return 'unavailable'; }
}

export async function enableAppMintNotifications() {
  const bridge = getAppMintBridge();
  if (!bridge?.enableNotifications) return { state: 'unavailable', changed: false, openedSettings: false };
  try { return await bridge.enableNotifications(); }
  catch { return { state: 'unavailable', changed: false, openedSettings: false }; }
}

export async function openAppMintNotificationSettings() {
  const bridge = getAppMintBridge();
  if (!bridge?.openNotificationSettings) return false;
  try { return Boolean(await bridge.openNotificationSettings()); }
  catch { return false; }
}

export async function sendAppMintTestNotification() {
  const native = typeof window !== 'undefined' ? window.WebToApk : null;
  if (!native?.notify) return { ok: false, reason: 'unavailable' };
  const state = await getAppMintNotificationState();
  if (state !== 'granted') return { ok: false, reason: state };
  try {
    const ok = native.notify(JSON.stringify({
      title: 'MiraFriends',
      body: 'As notificações estão configuradas neste aparelho!',
      tag: 'mirafriends-test-notification',
      openApp: true
    }));
    return { ok: Boolean(ok), reason: ok ? 'sent' : 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
