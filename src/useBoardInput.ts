import { useMemo, useState } from 'react';
import type { Chess, Color, Move, Square } from 'chess.js';
import { playSound } from './sounds';

// Clicking on the board: pick one of your pieces, then click a lit-up square to move it.
// `canMove` says whether the side to move may be moved from this screen right now.
export function useBoardInput(game: Chess, canMove: (color: Color) => boolean, onMove: (move: Move) => void) {
  // The pick belongs to one position. After any move, undo, or the friend's move, nothing is picked.
  const [picked, setPicked] = useState<{ game: Chess; square: Square } | null>(null);
  const selected = picked?.game === game ? picked.square : null;
  const legalMoves = useMemo(() => (selected ? game.moves({ square: selected, verbose: true }) : []), [game, selected]);

  function clickSquare(square: Square) {
    if (!canMove(game.turn())) return;
    const move = legalMoves.find((legal) => legal.to === square);
    if (selected && move) return onMove(move);
    const pickPiece = game.get(square)?.color === game.turn() && square !== selected;
    setPicked(pickPiece ? { game, square } : null);
    if (pickPiece) playSound('select');
  }

  return { selected, targets: legalMoves.map((move) => move.to), clickSquare };
}
