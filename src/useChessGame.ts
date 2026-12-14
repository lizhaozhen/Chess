import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import { playSound, soundForMove } from './sounds';
import { captureOf } from './chessUtils';
import type { CaptureEvent } from './chessUtils';

// A move is stored as "from → to". The game is rebuilt from this list,
// so undoing a move is as simple as removing the last item.
type MoveInput = { from: Square; to: Square; promotion: 'q' };

function replay(moves: MoveInput[]) {
  const game = new Chess();
  moves.forEach((move) => game.move(move));
  return game;
}

export function useChessGame() {
  const [moves, setMoves] = useState<MoveInput[]>([]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [capture, setCapture] = useState<CaptureEvent | null>(null);
  const game = useMemo(() => replay(moves), [moves]);
  const legalMoves = useMemo(() => (selected ? game.moves({ square: selected, verbose: true }) : []), [game, selected]);
  const targets = legalMoves.map((move) => move.to);

  function clickSquare(square: Square) {
    const move = legalMoves.find((legal) => legal.to === square);
    if (selected && move) {
      setMoves((old) => [...old, { from: selected, to: square, promotion: 'q' }]);
      setSelected(null);
      setCapture(captureOf(move));
      playSound(soundForMove(move));
      return;
    }
    const pickPiece = game.get(square)?.color === game.turn() && square !== selected;
    setSelected(pickPiece ? square : null);
    if (pickPiece) playSound('select');
  }

  function undo() {
    if (moves.length === 0) return;
    setMoves(moves.slice(0, -1));
    setSelected(null);
    setCapture(null);
    playSound('undo');
  }

  function restart() {
    setMoves([]);
    setSelected(null);
    setCapture(null);
  }

  // Ctrl+Z (or ⌘+Z on a Mac) takes back the last move.
  // No dependency list: the listener is renewed each render so it always sees the latest moves.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return { game, selected, targets, capture, clickSquare, undo, restart, canUndo: moves.length > 0 };
}
