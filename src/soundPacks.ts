import { buzz, knock, melody, noise, tone } from './audioKit';
import { kidPacks } from './kidSoundPacks';

// Each theme has its own full set of sounds. `t` is the time the sound starts.
export type SoundName = 'select' | 'move' | 'capture' | 'castle' | 'check' | 'win' | 'undo';
export type PackId = 'wood' | 'magic' | 'cartoon' | 'piggy' | 'ocean' | 'dino' | 'space' | 'candy' | 'snow' | 'unicorn';
export type Pack = Record<SoundName, (t: number) => void>;

// Classic: wooden pieces on a wooden board.
const wood: Pack = {
  select: (t) => knock(t, 520, 0.12),
  move: (t) => knock(t, 230, 0.55),
  capture: (t) => { knock(t, 190, 0.6); knock(t + 0.06, 300, 0.45); },
  castle: (t) => { knock(t, 230, 0.5); knock(t + 0.13, 250, 0.5); },
  check: (t) => { knock(t, 230, 0.5); tone(t + 0.04, 880, 0.35, 0.12, 'triangle'); tone(t + 0.04, 1320, 0.3, 0.06); },
  win: (t) => { knock(t, 230, 0.5); melody(t + 0.1, [523, 659, 784, 1047], 0.12, 0.6, 0.12); },
  undo: (t) => { tone(t, 620, 0.12, 0.08, 'triangle'); tone(t + 0.08, 440, 0.18, 0.08, 'triangle'); },
};

const sparkle = (t: number) => melody(t, [1568, 2093, 2637], 0.045, 0.35, 0.035, 'sine');

// Wizard: bells, sparkles, spell zaps and a mysterious chord.
const magic: Pack = {
  select: (t) => { tone(t, 1760, 0.25, 0.05); tone(t + 0.04, 2637, 0.25, 0.03); },
  move: (t) => { tone(t, 659, 0.5, 0.1, 'triangle'); tone(t, 988, 0.6, 0.05); sparkle(t + 0.05); },
  capture: (t) => { noise(t, 0.3, 0.25, 'highpass', 800, 6000); tone(t + 0.04, 1319, 0.35, 0.1, 'triangle', 330); sparkle(t + 0.2); },
  castle: (t) => { tone(t, 659, 0.5, 0.1, 'triangle'); tone(t + 0.15, 880, 0.6, 0.1, 'triangle'); },
  check: (t) => { for (const f of [440, 523, 622]) tone(t, f, 0.8, 0.06, 'triangle'); tone(t, 110, 0.9, 0.12); },
  win: (t) => { melody(t, [523, 659, 784, 1047, 1319], 0.1, 0.8, 0.09); sparkle(t + 0.55); },
  undo: (t) => { tone(t, 1500, 0.35, 0.07, 'sine', 400); sparkle(t + 0.05); },
};

// Cartoon: pops, boings, honks and a slide whistle.
const cartoon: Pack = {
  select: (t) => tone(t, 880, 0.06, 0.05, 'square'),
  move: (t) => tone(t, 300, 0.1, 0.18, 'sine', 900),
  capture: (t) => { knock(t, 160, 0.6); tone(t + 0.05, 180, 0.15, 0.14, 'sine', 520); tone(t + 0.2, 520, 0.2, 0.12, 'sine', 260); },
  castle: (t) => { tone(t, 300, 0.1, 0.16, 'sine', 900); tone(t + 0.14, 360, 0.1, 0.16, 'sine', 1100); },
  check: (t) => { buzz(t, 392, 392, 0.14, 0.18, 1800); buzz(t + 0.16, 330, 330, 0.22, 0.18, 1800); },
  win: (t) => { melody(t, [523, 659, 784, 1047], 0.09, 0.1, 0.05, 'square'); for (const f of [523, 659, 784]) tone(t + 0.4, f, 0.7, 0.07, 'triangle'); },
  undo: (t) => tone(t, 1400, 0.4, 0.1, 'sine', 300),
};

const squeak = (t: number, volume: number) => { tone(t, 900, 0.07, volume, 'sine', 1700); tone(t + 0.07, 1700, 0.09, volume * 0.8, 'sine', 1100); };
const oink = (t: number) => { buzz(t, 140, 100, 0.16, 0.3, 700); buzz(t + 0.2, 150, 110, 0.14, 0.26, 700); };

// Pink Piggy: squeaky toys, a happy "oink oink" and a music box.
const piggy: Pack = {
  select: (t) => tone(t, 1400, 0.06, 0.06, 'sine', 2000),
  move: (t) => squeak(t, 0.1),
  capture: (t) => { noise(t, 0.2, 0.15, 'lowpass', 900, 300); oink(t + 0.05); },
  castle: (t) => { squeak(t, 0.1); squeak(t + 0.18, 0.1); },
  check: (t) => {
    for (const d of [0, 0.1, 0.2]) tone(t + d, 1500, 0.08, 0.08, 'sine', 2200);
  },
  win: (t) => melody(t, [784, 659, 784, 1047, 1319, 1047, 1568], 0.13, 0.45, 0.08),
  undo: (t) => tone(t, 1600, 0.18, 0.08, 'sine', 700),
};

const bubble = (t: number, size: number) => tone(t, 400 * size, 0.09, 0.1, 'sine', 1100 * size);

// Under the Sea: bubbles, splashes, sonar pings and a harp.
const ocean: Pack = {
  select: (t) => bubble(t, 1.6),
  move: (t) => { bubble(t, 1); bubble(t + 0.09, 1.4); },
  capture: (t) => { noise(t, 0.4, 0.3, 'lowpass', 3000, 400); bubble(t + 0.1, 1.2); bubble(t + 0.2, 1.7); },
  castle: (t) => { bubble(t, 1); bubble(t + 0.15, 1.2); },
  check: (t) => { tone(t, 1200, 0.9, 0.1); tone(t + 0.35, 1200, 0.7, 0.04); },
  win: (t) => { melody(t, [392, 440, 523, 587, 659, 784, 880, 1047], 0.06, 0.9, 0.07); bubble(t + 0.6, 1.5); },
  undo: (t) => tone(t, 1400, 0.25, 0.08, 'sine', 500),
};

export const packs: Record<PackId, Pack> = { wood, magic, cartoon, piggy, ocean, ...kidPacks };
