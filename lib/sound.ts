export const KACHING_SOUND_URL = '/sounds/kaching.wav';
const SOUND_STORAGE_KEY = 'kapsy-admin-sound-enabled';

let audioEl: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;
let unlocked = false;
let lastPlayedAt = 0;

function getAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!audioEl) {
    audioEl = new Audio(KACHING_SOUND_URL);
    audioEl.preload = 'auto';
  }
  return audioEl;
}

export function isOrderSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setOrderSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}

/**
 * Unlocks audio playback on the first user gesture so iOS Safari and Chrome
 * allow playing the cash-register chime when a realtime order arrives later.
 */
export function unlockOrderSound(): void {
  if (unlocked || typeof window === 'undefined') return;
  unlocked = true;

  try {
    const el = getAudioElement();
    if (el) {
      el.load();
    }

    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    }
  } catch {
    // Best-effort unlock
  }
}

function playSynthFallback(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return false;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    const notes: Array<{ freq: number; start: number; duration: number; gain: number }> = [
      { freq: 1975.53, start: 0.0, duration: 0.18, gain: 0.18 }, // B6
      { freq: 2637.02, start: 0.09, duration: 0.55, gain: 0.24 }, // E7
      { freq: 3951.07, start: 0.09, duration: 0.38, gain: 0.12 }, // B7
      { freq: 5274.04, start: 0.15, duration: 0.25, gain: 0.08 }, // E8 shimmer
    ];

    for (const n of notes) {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gainNode.gain.setValueAtTime(0.0001, now + n.start);
      gainNode.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.008);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.duration + 0.02);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays the Shopify-style cash register "Ka-Ching!" sound.
 * Deduplicates rapid triggers (within 2.5s) unless `force` is true (preview button).
 */
export async function playCashRegisterSound(options?: { force?: boolean }): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const force = Boolean(options?.force);

  if (!force && !isOrderSoundEnabled()) {
    return false;
  }

  const nowMs = Date.now();
  if (!force && nowMs - lastPlayedAt < 2500) {
    return false;
  }
  lastPlayedAt = nowMs;

  try {
    const el = getAudioElement();
    if (el) {
      el.currentTime = 0;
      await el.play();
      return true;
    }
  } catch {
    // Fall back to Web Audio synthesis if HTMLAudioElement is blocked/unavailable
  }

  return playSynthFallback();
}
