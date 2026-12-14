import { useEffect, useRef, useState } from 'react';
import type { Chess } from 'chess.js';
import { captureOf } from './chessUtils';
import type { CaptureEvent } from './chessUtils';
import { playSound, soundForMove } from './sounds';

// When exactly one new move appears, play its sound and show the capture animation.
// This works the same for your moves, the computer's moves and a friend's moves online.
export function useMoveFeedback(game: Chess) {
  const [capture, setCapture] = useState<CaptureEvent | null>(null);
  const seen = useRef(game.history().length);

  useEffect(() => {
    const history = game.history({ verbose: true });
    const before = seen.current;
    seen.current = history.length;
    if (history.length === before) return;
    const move = history.at(-1);
    if (history.length !== before + 1 || !move) return setCapture(null); // Undo, new game, or catching up.
    setCapture(captureOf(move));
    playSound(soundForMove(move));
  }, [game]);

  return capture;
}
