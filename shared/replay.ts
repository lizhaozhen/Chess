import { Chess } from 'chess.js';

// One move, written as "from → to". A pawn reaching the far rank becomes a queen.
export type MoveInput = { from: string; to: string; promotion?: 'q' | 'r' | 'b' | 'n' };

// Rebuild a game by playing every move from the starting position.
export function replay(moves: readonly MoveInput[]): Chess {
  const game = new Chess();
  for (const move of moves) game.move(move);
  return game;
}
