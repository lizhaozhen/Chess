import { useState } from 'react';
import { characterSets, usePieceStyle } from './pieceSets';
import { isMuted, setMuted } from './sounds';
import { themes, useTheme } from './themes';

// How the game looks and sounds: theme, piece style and the mute switch.
export function useAppearance() {
  const [theme, setTheme] = useTheme();
  const [pieceStyle, setPieceStyle] = usePieceStyle();
  const [muted, setMutedState] = useState(isMuted);
  const characters = pieceStyle === 'characters' ? characterSets[theme] ?? null : null;
  const currentTheme = themes.find((option) => option.id === theme) ?? themes[0];

  function toggleSound() {
    setMuted(!muted);
    setMutedState(!muted);
  }

  return { theme, setTheme, pieceStyle, setPieceStyle, characters, currentTheme, muted, toggleSound };
}
