import React, { useCallback, useEffect, useState } from 'react';
import { asset } from './site-assets.js';
import { getMiraCalendarState, getMiraCalendarAssetNames, applyMiraAppMintIcon } from './site-calendar.js';
import { playMiraSound, unlockMiraAudio } from './site-audio.js';

function updateBrowserIcon(filename) {
  if (typeof document === 'undefined') return;
  const href = asset(filename);
  if (!href) return;
  let link = document.querySelector('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/png';
  link.href = href;
  const appleLink = document.querySelector('link[rel="apple-touch-icon"]');
  if (appleLink) appleLink.href = href;
}

/** Calendar state is recalculated on start and when the tab returns to the foreground. */
export function MiraSeasonalRuntime() {
  const [calendar, setCalendar] = useState(() => getMiraCalendarState());
  const refresh = useCallback(() => {
    const next = getMiraCalendarState(new Date());
    setCalendar(next);
    updateBrowserIcon(getMiraCalendarAssetNames(next.icon).icon);
    applyMiraAppMintIcon(next.activeKey);
    document.documentElement.dataset.miraSeason = next.activeKey;
    return next;
  }, []);

  useEffect(() => {
    refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  return null;
}

export function MiraSplashManager({ children }) {
  const [calendar, setCalendar] = useState(() => getMiraCalendarState());
  const [visible, setVisible] = useState(() => {
    try { return sessionStorage.getItem('mf-splash-shown-session') !== '1'; } catch { return true; }
  });
  const [closing, setClosing] = useState(false);

  const refresh = useCallback(() => {
    const next = getMiraCalendarState(new Date());
    setCalendar(next);
    updateBrowserIcon(getMiraCalendarAssetNames(next.icon).icon);
    applyMiraAppMintIcon(next.activeKey);
    document.documentElement.dataset.miraSeason = next.activeKey;
  }, []);

  useEffect(() => {
    refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  const dismiss = useCallback(() => {
    if (closing) return;
    setClosing(true);
    try { sessionStorage.setItem('mf-splash-shown-session', '1'); } catch {}
    window.setTimeout(() => setVisible(false), 260);
  }, [closing]);

  useEffect(() => {
    if (!visible) return undefined;
    let timer = window.setTimeout(() => {
      setClosing(true);
      try { sessionStorage.setItem('mf-splash-shown-session', '1'); } catch {}
      window.setTimeout(() => setVisible(false), 260);
    }, 1550);
    return () => window.clearTimeout(timer);
  }, [visible]);

  const splash = getMiraCalendarAssetNames(calendar.splash).splash;
  const isBirthday = calendar.activeKey === 'birthday';

  return <>
    {children}
    {visible && <div className={`mira-splash-screen${closing ? ' is-closing' : ''}`} role="dialog" aria-label="Abertura MiraFriends" onPointerDown={() => { unlockMiraAudio(); playMiraSound('splash'); }}>
      <img className="mira-splash-art" src={asset(splash)} alt="" fetchPriority="high" />
      <div className="mira-splash-vignette" aria-hidden="true" />
      {isBirthday && <p className="mira-splash-message">Celebrando mais um ano de conexões!</p>}
      <button className="mira-splash-enter" type="button" onClick={dismiss}>Entrar no MiraFriends</button>
      <span className="mira-splash-audio-hint">Toque para ativar o som de abertura</span>
    </div>}
  </>;
}
