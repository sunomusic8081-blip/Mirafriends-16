export const MIRA_SOUND_PACKS = [
  { id: 'magic', label: 'Mágico — sinos e brilho' },
  { id: 'cyber', label: 'Cyber — pulsos digitais' },
  { id: 'soft', label: 'Suave — toques delicados' },
  { id: 'playful', label: 'Divertido — pops animados' },
  { id: 'classic', label: 'Clássico — cliques elegantes' },
];

const DEFAULT_SOUND_SETTINGS = {
  master: true,
  pack: 'magic',
  splashPack: 'magic',
  splash: true,
  navigation: true,
  messages: true,
  likes: true,
  interactions: true,
  notifications: true,
  volume: 45,
  volumes: { splash: 70, navigation: 42, messages: 45, likes: 45, interactions: 42, notifications: 48 },
  styles: {},
  dmMessages: true,
  notificationsEnabled: true,
};

let audioContext = null;
let lastSoundAt = 0;

function readSettings(override) {
  if (override) return { ...DEFAULT_SOUND_SETTINGS, ...override, volumes: { ...DEFAULT_SOUND_SETTINGS.volumes, ...(override.volumes || {}) }, styles: { ...DEFAULT_SOUND_SETTINGS.styles, ...(override.styles || {}) } };
  try {
    const config = JSON.parse(localStorage.getItem('mf-mira-personalize') || '{}');
    const saved = config.sounds || {};
    return { ...DEFAULT_SOUND_SETTINGS, ...saved, dmMessages: config.dm?.sounds !== false, notificationsEnabled: config.notifications?.sounds !== false, volumes: { ...DEFAULT_SOUND_SETTINGS.volumes, ...(saved.volumes || {}) }, styles: { ...DEFAULT_SOUND_SETTINGS.styles, ...(saved.styles || {}) } };
  } catch {
    return DEFAULT_SOUND_SETTINGS;
  }
}

function context() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext || audioContext.state === 'closed') audioContext = new AudioContextClass();
  return audioContext;
}

const soundPatterns = {
  magic: { wave: 'sine', notes: [523.25, 659.25, 783.99], duration: 0.10, spacing: 0.075, peak: 0.16 },
  cyber: { wave: 'square', notes: [659.25, 987.77], duration: 0.055, spacing: 0.065, peak: 0.095 },
  soft: { wave: 'sine', notes: [440, 554.37], duration: 0.16, spacing: 0.12, peak: 0.12 },
  playful: { wave: 'triangle', notes: [698.46, 880, 783.99], duration: 0.075, spacing: 0.06, peak: 0.12 },
  classic: { wave: 'triangle', notes: [587.33], duration: 0.09, spacing: 0, peak: 0.12 },
};

function createTone(ctx, frequency, start, duration, peak, wave) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + Math.min(0.018, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.015);
}

/** Small original UI sounds synthesized locally; no audio files, API or network calls. */
export function playMiraSound(category = 'interactions', options = {}) {
  const settings = readSettings(options.settings);
  if (!settings.master || (!options.preview && settings[category] === false)) return false;
  if (!options.preview && category === 'messages' && !settings.dmMessages) return false;
  if (!options.preview && category === 'notifications' && !settings.notificationsEnabled) return false;
  const nowMs = Date.now();
  if (!options.preview && nowMs - lastSoundAt < 38) return false;
  lastSoundAt = nowMs;

  const ctx = context();
  if (!ctx) return false;
  const volume = Math.max(0, Math.min(100, Number(settings.volumes?.[category] ?? settings.volume ?? 0)));
  if (volume <= 0) return false;
  const pack = options.pack || settings.styles?.[category] || (category === 'splash' ? settings.splashPack : settings.pack) || 'magic';
  const pattern = soundPatterns[pack] || soundPatterns.magic;
  const level = (volume / 100) * pattern.peak * (category === 'splash' ? 0.82 : 1);
  const notes = category === 'splash' ? [523.25, 659.25, 783.99, 1046.5] : pattern.notes;
  const duration = category === 'splash' ? 0.18 : pattern.duration;
  const spacing = category === 'splash' ? 0.14 : pattern.spacing;

  const schedule = () => {
    if (!audioContext || audioContext.state === 'closed') return;
    const start = audioContext.currentTime + 0.012;
    notes.forEach((note, index) => createTone(audioContext, note, start + index * spacing, duration, level * (category === 'splash' ? 1 : (index === 0 ? 1 : 0.84)), pattern.wave));
  };
  if (ctx.state === 'suspended') {
    ctx.resume().then(schedule).catch(() => {});
  } else {
    schedule();
  }
  return true;
}

export function unlockMiraAudio() {
  const ctx = context();
  if (!ctx || ctx.state !== 'suspended') return Promise.resolve(Boolean(ctx));
  return ctx.resume().then(() => true).catch(() => false);
}

export function getMiraSoundSettings() {
  return readSettings();
}
