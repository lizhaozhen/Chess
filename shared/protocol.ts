import type { Color } from 'chess.js';
import type { MoveInput } from './replay';

// Messages between the page and the game server, sent as JSON over a WebSocket.

// Page → server.
export type ClientMessage =
  | { type: 'join'; playerId: string; prefer: Color | null }
  | { type: 'move'; ply: number; move: MoveInput }
  | { type: 'resign' };

export type SeatView = { taken: boolean; online: boolean };

// What one connected page sees of the room. `you` is null for someone who is watching.
export type RoomView = {
  moves: MoveInput[];
  seats: Record<Color, SeatView>;
  you: Color | null;
  resigned: Color | null;
};

export type ErrorCode = 'badMessage' | 'notPlayer' | 'waiting' | 'gameOver' | 'stale' | 'notYourTurn' | 'illegal';

// Server → page.
export type ServerMessage = { type: 'state'; room: RoomView } | { type: 'error'; code: ErrorCode };

// Game codes avoid look-alike characters (0/O, 1/I/L) so they are easy to read out loud.
export const roomCodeAlphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const roomCodeLength = 8;
const roomCodePattern = new RegExp(`^[${roomCodeAlphabet}]{${roomCodeLength}}$`);
const playerIdPattern = /^[A-Za-z0-9-]{8,64}$/;
const squarePattern = /^[a-h][1-8]$/;

export const isRoomCode = (code: string) => roomCodePattern.test(code);

const isColor = (value: unknown): value is Color => value === 'w' || value === 'b';

function parseMove(value: unknown): MoveInput | null {
  if (typeof value !== 'object' || value === null) return null;
  const { from, to, promotion } = value as Record<string, unknown>;
  if (typeof from !== 'string' || typeof to !== 'string') return null;
  if (!squarePattern.test(from) || !squarePattern.test(to)) return null;
  if (promotion === undefined) return { from, to };
  if (promotion !== 'q' && promotion !== 'r' && promotion !== 'b' && promotion !== 'n') return null;
  return { from, to, promotion };
}

// Check a message from a page. Anything unexpected becomes null and is ignored.
export function parseClientMessage(text: string): ClientMessage | null {
  if (text.length > 500) return null;
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  if (data.type === 'resign') return { type: 'resign' };
  if (data.type === 'join' && typeof data.playerId === 'string' && playerIdPattern.test(data.playerId)) {
    return { type: 'join', playerId: data.playerId, prefer: isColor(data.prefer) ? data.prefer : null };
  }
  if (data.type === 'move' && Number.isInteger(data.ply) && (data.ply as number) >= 0) {
    const move = parseMove(data.move);
    return move ? { type: 'move', ply: data.ply as number, move } : null;
  }
  return null;
}
