import { buzz, knock, melody, noise, tone } from './audioKit';
import type { Pack } from './soundPacks';

// Sound sets for the kids themes. `t` is the time the sound starts.

const stomp = (t: number, volume: number) => { tone(t, 90, 0.25, volume, 'sine', 45); noise(t, 0.15, volume * 0.6, 'lowpass', 400); };
const roar = (t: number) => { buzz(t, 170, 85, 0.65, 0.35, 900); buzz(t, 176, 90, 0.65, 0.2, 450); };

// Dino World: big stomps, roars and growls.
const dino: Pack = {
  select: (t) => knock(t, 120, 0.3),
  move: (t) => stomp(t, 0.4),
  capture: (t) => { stomp(t, 0.4); roar(t + 0.08); },
  castle: (t) => { stomp(t, 0.35); stomp(t + 0.22, 0.35); },
  check: (t) => buzz(t, 100, 140, 0.45, 0.3, 600),
  win: (t) => { roar(t); for (const d of [0.7, 0.95, 1.2]) stomp(t + d, 0.45); },
  undo: (t) => tone(t, 400, 0.25, 0.1, 'triangle', 120),
};

// Space Adventure: beeps, laser "pew", explosions and warp drive.
const space: Pack = {
  select: (t) => tone(t, 1320, 0.06, 0.04, 'square'),
  move: (t) => tone(t, 1800, 0.18, 0.05, 'square', 300),
  capture: (t) => { tone(t, 1800, 0.15, 0.05, 'square', 250); noise(t + 0.1, 0.5, 0.35, 'lowpass', 2000, 100); },
  castle: (t) => { tone(t, 300, 0.3, 0.1, 'sine', 1200); tone(t + 0.2, 400, 0.3, 0.1, 'sine', 1600); },
  check: (t) => [0, 0.18].forEach((d) => { tone(t + d, 880, 0.09, 0.04, 'square'); tone(t + d + 0.09, 660, 0.09, 0.04, 'square'); }),
  win: (t) => { tone(t, 200, 0.8, 0.1, 'sine', 2000); melody(t + 0.6, [523, 784, 1047, 1568], 0.1, 0.6, 0.08, 'sine'); },
  undo: (t) => tone(t, 1500, 0.35, 0.08, 'sine', 200),
};

const crunch = (t: number) => {
  for (const d of [0, 0.04, 0.08]) noise(t + d, 0.04, 0.25, 'bandpass', 2500);
};

// Candy Kingdom: plinky xylophone, candy crunches and a glockenspiel.
const candy: Pack = {
  select: (t) => tone(t, 2093, 0.1, 0.06),
  move: (t) => { tone(t, 1047, 0.15, 0.1, 'triangle'); tone(t + 0.05, 1568, 0.15, 0.06); },
  capture: (t) => { crunch(t); tone(t + 0.12, 2093, 0.2, 0.06); },
  castle: (t) => { tone(t, 1047, 0.15, 0.1, 'triangle'); tone(t + 0.12, 1319, 0.15, 0.1, 'triangle'); },
  check: (t) => { tone(t, 1319, 0.2, 0.1, 'triangle'); tone(t + 0.15, 1047, 0.3, 0.1, 'triangle'); },
  win: (t) => melody(t, [1047, 1319, 1568, 2093, 1568, 2093, 2637], 0.1, 0.4, 0.07),
  undo: (t) => melody(t, [1568, 1319, 1047], 0.07, 0.15, 0.07),
};

const bell = (t: number, frequency: number, volume: number) => { tone(t, frequency, 0.5, volume); noise(t, 0.05, volume, 'highpass', 7000); };

// Snowland: snow crunches, snowball "poof", sleigh bells.
const snow: Pack = {
  select: (t) => tone(t, 2637, 0.3, 0.03),
  move: (t) => { noise(t, 0.12, 0.2, 'lowpass', 1500); tone(t, 1760, 0.4, 0.04); },
  capture: (t) => { noise(t, 0.25, 0.3, 'lowpass', 4000, 600); noise(t + 0.15, 0.12, 0.2, 'lowpass', 1500); },
  castle: (t) => { noise(t, 0.12, 0.2, 'lowpass', 1500); noise(t + 0.18, 0.12, 0.2, 'lowpass', 1500); },
  check: (t) => {
    [0, 0.08, 0.16, 0.24].forEach((d, i) => {
      bell(t + d, i % 2 ? 2637 : 2093, 0.05);
    });
  },
  win: (t) => melody(t, [659, 659, 659, 659, 659, 659, 659, 784, 523, 587, 659], 0.15, 0.3, 0.08),
  undo: (t) => noise(t, 0.4, 0.15, 'bandpass', 800, 300),
};

const glitter = (t: number) => melody(t, [2349, 3136, 2794, 3520], 0.04, 0.25, 0.025, 'sine');

// Rainbow Unicorn: harp notes, glitter and a rainbow glissando.
const unicorn: Pack = {
  select: (t) => glitter(t),
  move: (t) => { melody(t, [784, 1175], 0.07, 0.6, 0.08); glitter(t + 0.1); },
  capture: (t) => { noise(t, 0.3, 0.15, 'highpass', 1500, 8000); melody(t + 0.05, [1175, 1568], 0.07, 0.5, 0.08); glitter(t + 0.2); },
  castle: (t) => melody(t, [784, 988, 1175], 0.08, 0.6, 0.08),
  check: (t) => {
    for (const f of [1047, 1319, 1568]) tone(t, f, 0.7, 0.05, 'triangle');
  },
  win: (t) => { melody(t, [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 2093], 0.05, 0.8, 0.06); glitter(t + 0.55); },
  undo: (t) => melody(t, [1568, 1175, 880, 659], 0.05, 0.3, 0.06),
};

export const kidPacks = { dino, space, candy, snow, unicorn };
