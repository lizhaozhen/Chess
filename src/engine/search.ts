import { Chess } from 'chess.js';
import type { Move } from 'chess.js';
import { evaluate, pieceValue } from './evaluate';

// The three computer players, from easiest to hardest.
export type Level = 'bunny' | 'fox' | 'lion';
export type EngineMove = { from: string; to: string; promotion?: string };

const mate = 100000;
class OutOfTime extends Error {}

// How long a player may think, and how far it follows chains of captures.
type Limits = { deadline: number; captureDepth: number };

// Look at promising moves first (big captures, promotions): it makes the search much faster.
function orderedMoves(game: Chess, capturesOnly = false): Move[] {
  const moves = game.moves({ verbose: true }).filter((move) => !capturesOnly || move.captured);
  const promise = (move: Move) =>
    (move.captured ? 10 * pieceValue[move.captured] - pieceValue[move.piece] : 0) + (move.promotion ? 800 : 0);
  return moves.sort((a, b) => promise(b) - promise(a));
}

// The evaluation seen by the player whose turn it is.
function scoreForMover(game: Chess) {
  const score = evaluate(game);
  return game.turn() === 'w' ? score : -score;
}

// After the planned moves, keep following captures so we don't stop in the middle of a trade.
function quiesce(game: Chess, alpha: number, beta: number, depth: number): number {
  const standPat = scoreForMover(game);
  if (depth === 0 || standPat >= beta) return standPat;
  let best = Math.max(alpha, standPat);
  for (const move of orderedMoves(game, true)) {
    game.move(move);
    const score = -quiesce(game, -beta, -best, depth - 1);
    game.undo();
    if (score >= beta) return score;
    best = Math.max(best, score);
  }
  return best;
}

// Classic "negamax with alpha-beta": try every move, assume the other side answers with its best move.
function negamax(game: Chess, depth: number, alpha: number, beta: number, ply: number, limits: Limits): number {
  if (performance.now() > limits.deadline) throw new OutOfTime();
  if (depth === 0) return game.isCheckmate() ? -mate + ply : quiesce(game, alpha, beta, limits.captureDepth);
  const moves = orderedMoves(game);
  if (moves.length === 0) return game.inCheck() ? -mate + ply : 0;
  let best = -Infinity;
  for (const move of moves) {
    game.move(move);
    const score = -negamax(game, depth - 1, -beta, -alpha, ply + 1, limits);
    game.undo();
    best = Math.max(best, score);
    alpha = Math.max(alpha, score);
    if (alpha >= beta) break;
  }
  return best;
}

type Scored = { move: Move; score: number };

// Score every move from the current position. With `exact`, every score is exact (slower);
// otherwise only the best move's score is guaranteed.
function scoreMoves(game: Chess, moves: Move[], depth: number, limits: Limits, exact: boolean): Scored[] {
  let alpha = -Infinity;
  return moves.map((move) => {
    game.move(move);
    const score = -negamax(game, depth - 1, -Infinity, exact ? Infinity : -alpha, 1, limits);
    game.undo();
    alpha = Math.max(alpha, score);
    return { move, score };
  });
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function toEngineMove(move: Move): EngineMove {
  return { from: move.from, to: move.to, promotion: move.promotion };
}

// Bunny: plays almost at random, but likes grabbing pieces now and then.
function bunnyMove(game: Chess): Move {
  const moves = game.moves({ verbose: true });
  const captures = moves.filter((move) => move.captured);
  return captures.length > 0 && Math.random() < 0.5 ? pickRandom(captures) : pickRandom(moves);
}

// Fox: looks two moves ahead (one if short on time), then picks any move that is "nearly best",
// so it makes mistakes sometimes.
function foxMove(game: Chess): Move {
  const limits = { deadline: performance.now() + 1200, captureDepth: 2 };
  let scored = scoreMoves(game, orderedMoves(game), 1, limits, true);
  try {
    scored = scoreMoves(game, orderedMoves(game), 2, limits, true);
  } catch (error) {
    if (!(error instanceof OutOfTime)) throw error;
  }
  const best = Math.max(...scored.map((item) => item.score));
  return pickRandom(scored.filter((item) => item.score >= best - 120)).move;
}

// Lion: thinks deeper and deeper (1, 2, 3, 4 moves ahead) until its 1.5 seconds run out.
function lionMove(game: Chess): Move {
  const limits = { deadline: performance.now() + 1500, captureDepth: 4 };
  let moves = orderedMoves(game);
  let best = moves[0];
  for (let depth = 1; depth <= 4; depth++) {
    try {
      const scored = scoreMoves(game, moves, depth, limits, false).sort((a, b) => b.score - a.score);
      best = scored[0].move;
      moves = scored.map((item) => item.move);
      if (scored[0].score > mate / 2) break;
    } catch (error) {
      if (error instanceof OutOfTime) break;
      throw error;
    }
  }
  return best;
}

export function chooseMove(fen: string, level: Level): EngineMove | null {
  const game = new Chess(fen);
  if (game.isGameOver()) return null;
  const pick = { bunny: bunnyMove, fox: foxMove, lion: lionMove }[level];
  return toEngineMove(pick(game));
}
