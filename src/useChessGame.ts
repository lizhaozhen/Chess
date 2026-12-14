import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import type { Color, Move, Square } from 'chess.js';
import { playSound, soundForMove } from './sounds';
import { captureOf, undoTarget } from './chessUtils';
import type { CaptureEvent } from './chessUtils';
import type { EngineMove } from './engine/search';

// A move is stored as "from → to". The game is rebuilt from this list,
// so undoing a move is as simple as removing the last item.
type MoveInput = { from: Square; to: Square; promotion: 'q' };

function replay(moves: MoveInput[]) {
  const game = new Chess();
  moves.forEach((move) => game.move(move));
  return game;
}

// `computer` is the color the computer plays, or null when two people play.
export function useChessGame(computer: Color | null) {
  const [moves, setMoves] = useState<MoveInput[]>([]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [capture, setCapture] = useState<CaptureEvent | null>(null);
  const game = useMemo(() => replay(moves), [moves]);
  const legalMoves = useMemo(() => (selected ? game.moves({ square: selected, verbose: true }) : []), [game, selected]);
  const targets = legalMoves.map((move) => move.to);
  const takeBackTo = undoTarget(moves.length, computer);

  function play(move: Move) {
    setMoves((old) => [...old, { from: move.from, to: move.to, promotion: 'q' }]);
    setSelected(null);
    setCapture(captureOf(move));
    playSound(soundForMove(move));
  }

  function clickSquare(square: Square) {
    if (game.turn() === computer) return; // Wait for the computer to finish its move.
    const move = legalMoves.find((legal) => legal.to === square);
    if (selected && move) return play(move);
    const pickPiece = game.get(square)?.color === game.turn() && square !== selected;
    setSelected(pickPiece ? square : null);
    if (pickPiece) playSound('select');
  }

  // The computer's chosen move, from the background worker.
  function playComputerMove(choice: EngineMove) {
    const move = game.moves({ verbose: true }).find((legal) => legal.from === choice.from && legal.to === choice.to);
    if (move) play(move);
  }

  function undo() {
    if (takeBackTo === null) return;
    setMoves(moves.slice(0, takeBackTo));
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

  return { game, selected, targets, capture, clickSquare, playComputerMove, undo, restart, canUndo: takeBackTo !== null };
}
