import type { Color } from 'chess.js';
import type { ErrorCode, RoomView } from './protocol';
import { replay } from './replay';
import type { MoveInput } from './replay';

// Everything the server remembers about one game. It is plain data, so it can be saved as is.
export type RoomState = {
  seats: Record<Color, string | null>; // The player id sitting on each side.
  moves: MoveInput[];
  resigned: Color | null;
};

export type Result = { ok: true; room: RoomState } | { ok: false; error: ErrorCode };

export const emptyRoom = (): RoomState => ({ seats: { w: null, b: null }, moves: [], resigned: null });

// Find this player's side. A new player takes a free side: the one they asked for if it is free.
// When both sides are taken by others, they can only watch (seat null).
export function claimSeat(room: RoomState, playerId: string, prefer: Color | null): { room: RoomState; seat: Color | null } {
  if (room.seats.w === playerId) return { room, seat: 'w' };
  if (room.seats.b === playerId) return { room, seat: 'b' };
  const free = (['w', 'b'] as const).filter((color) => room.seats[color] === null);
  const seat = prefer && free.includes(prefer) ? prefer : (free[0] ?? null);
  if (!seat) return { room, seat: null };
  return { room: { ...room, seats: { ...room.seats, [seat]: playerId } }, seat };
}

const bothSeated = (room: RoomState) => room.seats.w !== null && room.seats.b !== null;

// Check a move and add it to the game. `ply` is how many moves the page saw before this one,
// so a page that is behind (for example after a quick double click) cannot play twice.
export function applyMove(room: RoomState, seat: Color | null, ply: number, move: MoveInput): Result {
  if (!seat) return { ok: false, error: 'notPlayer' };
  if (!bothSeated(room)) return { ok: false, error: 'waiting' };
  const game = replay(room.moves);
  if (room.resigned || game.isGameOver()) return { ok: false, error: 'gameOver' };
  if (ply !== room.moves.length) return { ok: false, error: 'stale' };
  if (game.turn() !== seat) return { ok: false, error: 'notYourTurn' };
  try {
    game.move(move);
  } catch {
    return { ok: false, error: 'illegal' };
  }
  return { ok: true, room: { ...room, moves: [...room.moves, move] } };
}

export function resign(room: RoomState, seat: Color | null): Result {
  if (!seat) return { ok: false, error: 'notPlayer' };
  if (!bothSeated(room)) return { ok: false, error: 'waiting' };
  if (room.resigned || replay(room.moves).isGameOver()) return { ok: false, error: 'gameOver' };
  return { ok: true, room: { ...room, resigned: seat } };
}

// The room as one page sees it. `online` says which sides have a page connected right now.
export function viewFor(room: RoomState, you: Color | null, online: Record<Color, boolean>): RoomView {
  return {
    moves: room.moves,
    seats: {
      w: { taken: room.seats.w !== null, online: online.w },
      b: { taken: room.seats.b !== null, online: online.b },
    },
    you,
    resigned: room.resigned,
  };
}
