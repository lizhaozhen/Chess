import { useEffect, useMemo, useState } from 'react';
import type { Color, Move } from 'chess.js';
import { playSound } from './sounds';
import { undoTarget } from './chessUtils';
import { replay } from '../shared/replay';
import type { MoveInput } from '../shared/replay';
import type { EngineMove } from './engine/search';
import { useBoardInput } from './useBoardInput';
import { useMoveFeedback } from './useMoveFeedback';

// A game on this screen. It is stored as a list of moves and rebuilt from that list,
// so undoing a move is as simple as removing the last item.
// `computer` is the color the computer plays, or null when two people play.
export function useChessGame(computer: Color | null) {
  const [moves, setMoves] = useState<MoveInput[]>([]);
  const game = useMemo(() => replay(moves), [moves]);
  const takeBackTo = undoTarget(moves.length, computer);
  const play = (move: Move) => setMoves((old) => [...old, { from: move.from, to: move.to, promotion: 'q' }]);
  const input = useBoardInput(game, (color) => color !== computer, play); // Wait for the computer to finish its move.
  const capture = useMoveFeedback(game);

  // The computer's chosen move, from the background worker.
  function playComputerMove(choice: EngineMove) {
    const move = game.moves({ verbose: true }).find((legal) => legal.from === choice.from && legal.to === choice.to);
    if (move) play(move);
  }

  function undo() {
    if (takeBackTo === null) return;
    setMoves(moves.slice(0, takeBackTo));
    playSound('undo');
  }

  const restart = () => setMoves([]);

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

  return { game, ...input, capture, playComputerMove, undo, restart, canUndo: takeBackTo !== null };
}
