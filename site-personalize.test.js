import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
const appDir = path.dirname(fileURLToPath(import.meta.url));
const source = file => fs.readFileSync(path.join(appDir, file), 'utf8');

test('the eight interface presets have individual presentation rules', () => {
  const component = source('site-personalize.jsx');
  const css = source('site-style.css');
  const styles = ['Modern Glass','CyberTech','Minimal','Playful','Elegance','Holographic','Magazine','Compact'];
  for (const style of styles) {
    assert.ok(component.includes(style), `missing interface ${style}`);
    assert.ok(css.includes(`data-mira-style="${style.toLowerCase().replaceAll(' ','-')}"`), `missing CSS rules for ${style}`);
  }
  assert.match(css, /data-mira-style="magazine"[^\n]*feed-post-list/);
  assert.match(css, /data-mira-style="compact"[^\n]*feed-post-list/);
  assert.match(css, /--mira-motion-duration/);
  assert.match(css, /--mira-motion-distance/);
});

test('mobile navigation keeps every destination reachable in all modes', () => {
  const app = source('site-app.jsx');
  const css = source('site-style.css');
  assert.match(app, /NAV\.map/);
  assert.match(app, /personalization\?\.navigation==='side'\?\[\.\.\.NAV,\.\.\.EXTRA\]:EXTRA/);
  for (const mode of ['traditional','floating','side','radial','minimal']) assert.ok(css.includes(`data-mira-navigation="${mode}"`), `missing navigation mode ${mode}`);
  assert.match(css, /mobile-bottom-nav \.nav-item/);
  assert.match(css, /mobile-nav-sheet/);
});

test('five icon files and five splash files are included locally', () => {
  for (const key of ['standard','christmas','easter','new-year','birthday']) {
    assert.ok(fs.existsSync(path.join(appDir, `asset-mira-icon-${key}.png`)), `missing icon ${key}`);
    assert.ok(fs.existsSync(path.join(appDir, `asset-mira-splash-${key}.jpg`)), `missing splash ${key}`);
  }
  for (const file of ['asset-pwa-192.png','asset-pwa-512.png','asset-apple-touch-icon.png','manifest.webmanifest']) {
    assert.ok(fs.existsSync(path.join(appDir,'public',file)), `missing public PWA asset ${file}`);
  }
  for (const file of ['asset-pwa-192.png','asset-pwa-512.png','asset-apple-touch-icon.png']) {
    assert.deepEqual(fs.readFileSync(path.join(appDir,file)),fs.readFileSync(path.join(appDir,'public',file)),`PWA asset copies differ: ${file}`);
  }
});

test('splash, navigation and all common actions receive configurable sound handlers', () => {
  const app = source('site-personalize.jsx');
  const audio = source('site-audio.js');
  const splash = source('site-seasonal.jsx');
  assert.match(app, /document\.addEventListener\('click',clickSound,true\)/);
  assert.match(app, /document\.addEventListener\('change',changeSound,true\)/);
  assert.match(app, /document\.addEventListener\('submit',submitSound,true\)/);
  assert.match(app, /MIRA_SOUND_PACKS\.map/);
  assert.match(audio, /AudioContext/);
  assert.match(splash, /playMiraSound\('splash'\)/);
  assert.match(splash, /applyMiraAppMintIcon\(next\.activeKey\)/);
  const calendar = source('site-calendar.js');
  assert.match(calendar, /getAvailableIcons/);
  assert.match(calendar, /setAppIcon\(name\)/);
  assert.match(calendar, /'AnoNovo'/);
});
