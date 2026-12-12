import type { CharacterId } from '../types/game';

let audioCtx: AudioContext | null = null;
let isMuted = false;
let isBgmMuted = false;
let bgmTimer: number | null = null;
let bgmStep = 0;
let lastBlipAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  if (!isMuted && !isBgmMuted) {
    startBgm();
  }
}

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
  if (isMuted) {
    stopBgm();
  } else if (!isBgmMuted && audioCtx) {
    startBgm();
  }
}

export function setBgmMuted(muted: boolean) {
  isBgmMuted = muted;
  if (isBgmMuted) {
    stopBgm();
  } else if (!isMuted && audioCtx) {
    startBgm();
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  startTimeOffset = 0,
  volume = 0.12,
  endFreq?: number
) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startTimeOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.002, volume), now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.025);
}

// 밝고 경쾌한 32스텝 모험풍 BGM 루프 (C major / G / Am / F)
const BGM_MELODY: Array<number | null> = [
  523.25, null, 659.25, 783.99, 659.25, null, 587.33, 659.25,
  523.25, null, 392.0, null, 440.0, 493.88, 523.25, null,
  659.25, null, 783.99, 880.0, 783.99, null, 659.25, 587.33,
  523.25, 587.33, 659.25, null, 587.33, null, null, null,
];

const BGM_BASS: Array<number | null> = [
  261.63, null, null, null, 196.0, null, null, null,
  220.0, null, null, null, 174.61, null, 196.0, null,
  261.63, null, null, null, 196.0, null, null, null,
  174.61, null, 196.0, null, 261.63, null, null, null,
];

export function startBgm() {
  if (typeof window === 'undefined' || isMuted || isBgmMuted || bgmTimer !== null) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  bgmTimer = window.setInterval(() => {
    if (isMuted || isBgmMuted) {
      stopBgm();
      return;
    }
    const activeCtx = getAudioContext();
    if (!activeCtx || activeCtx.state !== 'running') return;

    const idx = bgmStep % BGM_MELODY.length;
    const mel = BGM_MELODY[idx];
    const bass = BGM_BASS[idx];

    if (mel) {
      playTone(mel, 0.21, 'triangle', 0, 0.032);
    }
    if (bass) {
      playTone(bass, 0.28, 'sine', 0, 0.028);
    }

    bgmStep += 1;
  }, 240);
}

export function stopBgm() {
  if (bgmTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

export function playClick() {
  playTone(540, 0.055, 'triangle', 0, 0.065, 680);
}

export function playTypeBlip(speakerId?: CharacterId) {
  if (isMuted) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastBlipAt < 55) return;
  lastBlipAt = now;

  const baseFreq = speakerId === 'harin' ? 660 : speakerId === 'doyun' ? 540 : 460;
  playTone(baseFreq + ((now % 40) - 20), 0.032, 'sine', 0, 0.025);
}

export function playCorrect(combo = 1) {
  const boost = Math.min(Math.max(0, combo - 1), 6) * 32;
  playTone(523.25 + boost, 0.1, 'triangle', 0, 0.13);
  playTone(659.25 + boost, 0.14, 'triangle', 0.075, 0.14);
  if (combo >= 3) {
    playTone(783.99 + boost, 0.18, 'sine', 0.15, 0.12);
    playTone(1046.5 + boost, 0.2, 'triangle', 0.21, 0.1);
  }
}

export function playWrong() {
  playTone(230, 0.14, 'sawtooth', 0, 0.1, 180);
  playTone(165, 0.22, 'sawtooth', 0.11, 0.11, 130);
}

export function playHeartBreak() {
  playTone(392, 0.13, 'sawtooth', 0, 0.1, 310);
  playTone(293.66, 0.15, 'sawtooth', 0.12, 0.1, 220);
  playTone(196, 0.32, 'sawtooth', 0.25, 0.11, 140);
}

export function playCooldownReady() {
  playTone(587.33, 0.08, 'sine', 0, 0.075);
  playTone(880, 0.13, 'triangle', 0.07, 0.09);
}

export function playSplash() {
  playTone(330, 0.26, 'sine', 0, 0.08, 740);
  playTone(659.25, 0.14, 'triangle', 0.12, 0.11);
  playTone(987.77, 0.22, 'triangle', 0.21, 0.12);
}

export function playCutin() {
  playTone(740, 0.07, 'triangle', 0, 0.11);
  playTone(1046.5, 0.13, 'triangle', 0.055, 0.13);
}

export function playLocationShift() {
  playTone(440, 0.08, 'sine', 0, 0.08);
  playTone(554.37, 0.09, 'sine', 0.06, 0.09);
  playTone(659.25, 0.14, 'triangle', 0.12, 0.1);
}

export function playVaultDigit() {
  playTone(880, 0.05, 'square', 0, 0.065);
  playTone(1046.5, 0.12, 'triangle', 0.055, 0.12);
  playTone(1318.51, 0.2, 'sine', 0.12, 0.13);
}

export function playStageClear() {
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.2, 'triangle', idx * 0.085, 0.13);
  });
}

export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.26, 'triangle', idx * 0.095, 0.14);
  });
}
