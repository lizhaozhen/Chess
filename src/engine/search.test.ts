import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { chooseMove } from './search';
import type { Level } from './search';

const isLegal = (fen: string, move: { from: string; to: string } | null) =>
  !!move && new Chess(fen).moves({ verbose: true }).some((legal) => legal.from === move.from && legal.to === move.to);

describe('chooseMove', () => {
  it.each<Level>(['bunny', 'fox', 'lion'])('%s always picks a legal move', (level) => {
    const fen = new Chess().fen();
    expect(isLegal(fen, chooseMove(fen, level))).toBe(true);
  });

  it('has no move when the game is over', () => {
    const mated = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
    expect(chooseMove(mated, 'lion')).toBeNull();
  });

  it('lion takes a queen left hanging', () => {
    const fen = 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'; // The knight on f3 can take the queen on h4.
    const game = new Chess(fen);
    const move = chooseMove(fen, 'lion');
    expect(move && game.get(move.to as never)?.type).toBe('q');
  }, 10_000);

  it('lion plays checkmate in one', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'; // Rd8# is a back-rank mate.
    expect(chooseMove(fen, 'lion')).toMatchObject({ from: 'd1', to: 'd8' });
  }, 10_000);
});
