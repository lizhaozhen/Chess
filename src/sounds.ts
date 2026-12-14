import type { Move } from 'chess.js';
import { audio } from './audioKit';
import { packs } from './soundPacks';
import type { PackId, SoundName } from './soundPacks';

export type { PackId, SoundName };

const storageKey = 'chess-muted';
let muted = localStorage.getItem(storageKey) === '1';
let pack: PackId = 'wood';

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem(storageKey, value ? '1' : '0');
}

// The theme picks which set of sounds to use (see soundPacks.ts).
export function setSoundPack(value: PackId) {
  pack = value;
}

export function playSound(name: SoundName) {
  if (muted) return;
  try {
    packs[pack][name](audio().currentTime + 0.01);
  } catch {
    // Audio is a bonus: if the browser blocks it, the game still works.
  }
}

// Pick the sound that fits a move: checkmate, check, castling, capture or a plain move.
export function soundForMove(move: Move): SoundName {
  if (move.san.includes('#')) return 'win';
  if (move.san.includes('+')) return 'check';
  if (/[kq]/.test(move.flags)) return 'castle';
  if (/[ce]/.test(move.flags)) return 'capture';
  return 'move';
}
