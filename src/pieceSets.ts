import { useEffect, useState } from 'react';
import type { PieceSymbol } from 'chess.js';
import type { ThemeId } from './themes';

// Character pieces: each theme swaps the pieces for its own cast of characters.
// Order of every row: king, queen, rook, bishop, knight, pawn.
export type CharacterSet = { w: Record<PieceSymbol, string>; b: Record<PieceSymbol, string> };

function cast(white: string[], black: string[]): CharacterSet {
  const toSet = (list: string[]) => ({ k: list[0], q: list[1], r: list[2], b: list[3], n: list[4], p: list[5] });
  return { w: toSet(white), b: toSet(black) };
}

export const characterSets: Partial<Record<ThemeId, CharacterSet>> = {
  wizard: cast(['🧙', '🧚', '🏰', '🦉', '🦄', '🕯️'], ['🧛', '🧝', '🏚️', '🦇', '🐉', '🕷️']),
  cartoon: cast(['🦁', '🐯', '🐘', '🦒', '🦓', '🐥'], ['🐻', '🐼', '🦏', '🦩', '🐴', '🐸']),
  piggy: cast(['🐷', '🐰', '🏡', '🐑', '🐴', '🐥'], ['🐺', '🦊', '🏚️', '🐱', '🐮', '🐭']),
  ocean: cast(['🐋', '🐬', '🐢', '🐠', '🦭', '🐟'], ['🦈', '🐙', '🦀', '🦑', '🐡', '🦐']),
  dino: cast(['🦕', '🦖', '🌋', '🥚', '🦎', '🐣'], ['🐊', '🐉', '🪨', '🦴', '🦎', '🐍']),
  space: cast(['👨‍🚀', '👩‍🚀', '🚀', '🛰️', '🌙', '⭐'], ['👽', '👾', '🛸', '🌠', '🪐', '☄️']),
  candy: cast(['🎂', '🧁', '🍰', '🍭', '🍦', '🍬'], ['🍩', '🍪', '🍫', '🍡', '🍮', '🍒']),
  snow: cast(['⛄', '🦢', '🏔️', '🦉', '🦌', '🐧'], ['🐺', '🦊', '🛷', '🦭', '🐗', '🐿️']),
  unicorn: cast(['🦄', '🧚', '🏰', '🌈', '🐎', '🌸'], ['🐲', '🧜', '⛰️', '🌙', '🦋', '🍄']),
};

export type PieceStyle = 'classic' | 'characters';
const storageKey = 'chess-piece-style';

// Remembers whether the player wants classic pieces or the theme's characters.
export function usePieceStyle() {
  const [style, setStyle] = useState<PieceStyle>(() => (localStorage.getItem(storageKey) === 'classic' ? 'classic' : 'characters'));
  useEffect(() => localStorage.setItem(storageKey, style), [style]);
  return [style, setStyle] as const;
}
