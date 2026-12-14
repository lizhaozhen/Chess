import type { Color } from 'chess.js';
import type { Copy, Locale } from './i18n';
import { computerColor, opponents, useGameSettings } from './opponents';
import type { GameSettings } from './opponents';
import { useChessGame } from './useChessGame';
import { useComputer } from './useComputer';

// Everything about the current game: the board, the opponent, and whose side is at the bottom.
export function useMatch(locale: Locale, copy: Copy) {
  const [settings, setSettings] = useGameSettings();
  const computer = computerColor(settings);
  const chess = useChessGame(computer);
  const level = settings.opponent === 'human' ? null : settings.opponent;
  const { thinking } = useComputer({ game: chess.game, level, color: computer, onMove: chess.playComputerMove });
  // Playing Black against the computer turns the board so your pieces are at the bottom.
  const flipped = computer === 'w';

  // Switching sides starts a new game, with the board turned your way.
  function changeSettings(next: GameSettings) {
    if (next.humanColor !== settings.humanColor) chess.restart();
    setSettings(next);
  }

  // What each player bar shows: "You" and the computer's name, or nothing for two players.
  function player(color: Color) {
    const opponent = opponents.find((item) => item.id === settings.opponent);
    const tag = !computer ? null : color === computer ? `${opponent?.icon} ${opponent?.name[locale]}` : copy.you;
    return { color, tag, thinking: thinking && color === computer };
  }

  return {
    ...chess, settings, flipped, changeSettings,
    you: computer ? settings.humanColor : null,
    top: player(flipped ? 'w' : 'b'),
    bottom: player(flipped ? 'b' : 'w'),
  };
}
