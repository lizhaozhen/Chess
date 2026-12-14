import { useMemo, useState } from 'react';
import type { Color, Move } from 'chess.js';
import type { RoomView } from '../../shared/protocol';
import { replay } from '../../shared/replay';
import type { MoveInput } from '../../shared/replay';
import { useBoardInput } from '../useBoardInput';
import { useMoveFeedback } from '../useMoveFeedback';
import { useRoomConnection } from './connection';
import type { LinkStatus } from './connection';

// A move we already show on the board while the server checks it. `ply` is its place in the game.
type Pending = { ply: number; move: MoveInput };

// A game with a friend on another screen. The server keeps the real list of moves;
// this page shows it, and sends our own moves to the server.
export function useOnlineGame(server: string, code: string, prefer: Color | null) {
  const [view, setView] = useState<RoomView | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [status, setStatus] = useState<LinkStatus>('connecting');
  const send = useRoomConnection(server, code, prefer, { onState: setView, onError: () => setPending(null), onStatus: setStatus });

  const serverMoves = view?.moves;
  // Once the server's list has grown past our move, the server copy wins.
  const waitingFor = pending && serverMoves?.length === pending.ply ? pending.move : null;
  const moves = useMemo(() => (waitingFor ? [...(serverMoves ?? []), waitingFor] : (serverMoves ?? [])), [serverMoves, waitingFor]);
  const game = useMemo(() => replay(moves), [moves]);
  const you = view?.you ?? null;
  const bothHere = !!view?.seats.w.taken && !!view?.seats.b.taken;
  const canPlay = status === 'open' && bothHere && !view?.resigned && !waitingFor;

  function play(move: Move) {
    const input: MoveInput = move.promotion ? { from: move.from, to: move.to, promotion: 'q' } : { from: move.from, to: move.to };
    setPending({ ply: moves.length, move: input });
    send({ type: 'move', ply: moves.length, move: input });
  }

  const input = useBoardInput(game, (color) => canPlay && color === you, play);
  const capture = useMoveFeedback(game);
  const resign = () => send({ type: 'resign' });

  return { game, ...input, capture, view, status, you, bothHere, resign };
}
