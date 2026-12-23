import { MELODIES, noteFrequency } from './melodies';
import { Synth } from './Synth';

const MUTED_KEY = 'gift-wheel/muted';

let synth: Synth | null = null;
let muted = readMuted();

/** Browsers allow sound only after a touch, so the synth starts with the first one. */
export function unlockSound() {
  synth ??= new Synth();
  synth.setMuted(muted);
  synth.wake();
}

export const isMuted = () => muted;

export function setMuted(value: boolean) {
  muted = value;
  synth?.setMuted(value);
  try {
    localStorage.setItem(MUTED_KEY, String(value));
  } catch {
    return;
  }
}

export const sounds = {
  tap() {
    synth?.tone(720, 'triangle', { gain: 0.12, length: 0.07 }, 980);
  },

  spinStart() {
    synth?.hiss('bandpass', 260, { gain: 0.3, length: 1.7 }, 2600);
    for (let i = 0; i < 16; i++) sleighBell(0.3 + i * 0.16, 0.1 * (1 - i / 20));
  },

  peg(speed: number) {
    const pitch = 900 + Math.min(1.2, speed) * 500;
    synth?.hiss('bandpass', pitch * 2.4, { gain: 0.5, length: 0.03 });
    synth?.tone(pitch, 'triangle', { gain: 0.16, length: 0.05 }, pitch * 0.6);
  },

  drumRoll(seconds: number) {
    const hits = Math.floor(seconds * 22);
    for (let i = 0; i < hits; i++) {
      const progress = i / hits;
      synth?.hiss('lowpass', 420, {
        at: progress * seconds,
        gain: 0.05 + 0.2 * progress ** 2,
        length: 0.09,
      });
    }
  },

  /** Every player has their own carol. */
  winner(playerIndex: number) {
    synth?.hiss('highpass', 5200, { gain: 0.22, length: 1.6 });
    synth?.tone(98, 'sine', { gain: 0.5, length: 0.5 }, 48);
    let at = 0.12;
    for (const [note, beats] of MELODIES[playerIndex % MELODIES.length]) {
      synth?.bell(noteFrequency(note), { at, gain: 0.24, length: 1.3 });
      synth?.tone(noteFrequency(note - 12), 'triangle', { at, gain: 0.1, length: beats * 0.24 });
      sleighBell(at, 0.07);
      at += beats * 0.19;
    }
  },

  giftShake() {
    for (let i = 0; i < 9; i++) {
      synth?.hiss('lowpass', 900, { at: i * 0.12, gain: 0.1 + i * 0.03, length: 0.06 });
      synth?.tone(150 + i * 22, 'square', { at: i * 0.12, gain: 0.03, length: 0.06 });
    }
  },

  giftOpen() {
    synth?.tone(180, 'sine', { gain: 0.5, length: 0.18 }, 900);
    synth?.hiss('highpass', 3000, { gain: 0.35, length: 2.2 });
    const chord = [60, 64, 67, 72, 76, 79, 84, 88, 91, 96];
    chord.forEach((note, i) =>
      synth?.bell(noteFrequency(note), { at: 0.1 + i * 0.07, gain: 0.16, length: 2 }),
    );
  },

  washingMachine() {
    synth?.hiss('lowpass', 160, { at: 0.5, gain: 0.5, length: 3.4 }, 700);
    synth?.tone(70, 'sawtooth', { at: 0.5, gain: 0.07, length: 3.4 }, 210);
    [79, 84, 88].forEach((note, i) =>
      synth?.tone(noteFrequency(note), 'sine', { at: 2.2 + i * 0.16, gain: 0.14, length: 0.3 }),
    );
  },

  finale() {
    MELODIES.slice(0, 2)
      .flat()
      .forEach(([note], i) =>
        synth?.bell(noteFrequency(note), { at: i * 0.2, gain: 0.2, length: 1.6 }),
      );
  },
};

function sleighBell(at: number, gain: number) {
  synth?.hiss('highpass', 7200, { at, gain, length: 0.09 });
  synth?.tone(4300, 'sine', { at, gain: gain * 0.25, length: 0.12 });
}

function readMuted() {
  try {
    return localStorage.getItem(MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}
