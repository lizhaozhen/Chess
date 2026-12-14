import { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import type { Locale } from './i18n';
import type { Level } from './engine/search';

export type OpponentId = 'human' | Level;

export const opponents: { id: OpponentId; icon: string; name: Record<Locale, string>; hint: Record<Locale, string> }[] = [
  { id: 'human', icon: '👫', name: { zh: '两人对下', en: 'Two players' }, hint: { zh: '和家人一起轮流下', en: 'Take turns with family' } },
  { id: 'bunny', icon: '🐰', name: { zh: '小兔子', en: 'Bunny' }, hint: { zh: '刚学会走棋，很好赢', en: 'Just learning, easy to beat' } },
  { id: 'fox', icon: '🦊', name: { zh: '小狐狸', en: 'Fox' }, hint: { zh: '有点聪明，偶尔犯错', en: 'Clever, but makes mistakes' } },
  { id: 'lion', icon: '🦁', name: { zh: '大狮子', en: 'Lion' }, hint: { zh: '认真思考，很难赢', en: 'Thinks hard, tough to beat' } },
];

export type GameSettings = { opponent: OpponentId; humanColor: Color };
const storageKey = 'chess-settings';

function loadSettings(): GameSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<GameSettings>;
    const opponent = opponents.some((item) => item.id === saved.opponent) ? saved.opponent! : 'human';
    return { opponent, humanColor: saved.humanColor === 'b' ? 'b' : 'w' };
  } catch {
    return { opponent: 'human', humanColor: 'w' };
  }
}

// Who you play against and which side you take, remembered between visits.
export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  useEffect(() => localStorage.setItem(storageKey, JSON.stringify(settings)), [settings]);
  return [settings, setSettings] as const;
}

// The color the computer plays, or null in a two-player game.
export function computerColor(settings: GameSettings): Color | null {
  if (settings.opponent === 'human') return null;
  return settings.humanColor === 'w' ? 'b' : 'w';
}
