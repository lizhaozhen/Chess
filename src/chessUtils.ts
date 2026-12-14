import type { Chess, Color, Move, Piece, PieceSymbol, Square } from 'chess.js';

const pieceValues: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export function pieceImage(piece: Piece) {
  return `/pieces/${piece.color}${piece.type}.svg`;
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
