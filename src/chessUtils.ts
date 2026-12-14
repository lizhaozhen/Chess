import type { Chess, Color, Move, Piece, PieceSymbol, Square } from 'chess.js';

const pieceValues: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// BASE_URL is "/Chess/" on GitHub Pages (see vite.config.ts), so images are found there too.
export function pieceImage(piece: Pick<Piece, 'color' | 'type'>) {
  return `${import.meta.env.BASE_URL}pieces/${piece.color}${piece.type}.svg`;
}

// The pieces that `color` has captured, biggest first.
export function capturedBy(game: Chess, color: Color): PieceSymbol[] {
  return game
    .history({ verbose: true })
    .filter((move) => move.color === color && move.captured)
    .map((move) => move.captured as PieceSymbol)
    .sort((a, b) => pieceValues[b] - pieceValues[a]);
}

export function materialScore(pieces: PieceSymbol[]) {
  return pieces.reduce((total, piece) => total + pieceValues[piece], 0);
}

// The square of the king that is in check right now, if any.
export function checkedKing(game: Chess): Square | null {
  if (!game.inCheck()) return null;
  return game.findPiece({ type: 'k', color: game.turn() })[0] ?? null;
}

// A capture to animate. `id` changes every time, so the animation restarts.
export type CaptureEvent = { id: number; square: Square; piece: Piece };

let nextCaptureId = 1;

export function captureOf(move: Move): CaptureEvent | null {
  if (!move.captured) return null;
  // En passant: the captured pawn sits beside the target square, not on it.
  const square = (move.flags.includes('e') ? `${move.to[0]}${move.from[1]}` : move.to) as Square;
  return { id: nextCaptureId++, square, piece: { color: move.color === 'w' ? 'b' : 'w', type: move.captured } };
}

// Who makes the move number `plies` (counting from 0): White moves first.
const moverOf = (plies: number): Color => (plies % 2 === 0 ? 'w' : 'b');

// How many moves to keep after "undo", or null if there is nothing to take back.
// Against the computer we also take back its reply, so it is your turn again.
export function undoTarget(length: number, computer: Color | null): number | null {
  let target = length - 1;
  while (computer && target > 0 && moverOf(target) === computer) target--;
  if (target < 0) return null;
  // Only the computer's opening move would be removed: nothing of yours to take back.
  if (computer && moverOf(target) === computer) return null;
  return target;
}
