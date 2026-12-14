import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { capturedBy, captureOf, materialScore, undoTarget } from './chessUtils';

describe('undoTarget', () => {
  it('takes back one move when two people play', () => {
    expect(undoTarget(3, null)).toBe(2);
    expect(undoTarget(0, null)).toBeNull();
  });

  it('also takes back the computer’s reply', () => {
    expect(undoTarget(2, 'b')).toBe(0); // You (White) moved, the computer answered: back to the start.
    expect(undoTarget(3, 'w')).toBe(1); // Computer, you, computer: keep only the computer's first move.
  });

  it('has nothing to undo when only the computer has moved', () => {
    expect(undoTarget(1, 'w')).toBeNull();
  });
});

describe('captureOf', () => {
  it('finds the captured piece, even in en passant', () => {
    const game = new Chess('rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3');
    const capture = captureOf(game.move('exf6'));
    expect(capture?.square).toBe('f5'); // The black pawn was beside the white pawn, not on f6.
    expect(capture?.piece).toEqual({ color: 'b', type: 'p' });
  });

  it('is null for a quiet move', () => {
    expect(captureOf(new Chess().move('e4'))).toBeNull();
  });
});

describe('captured pieces', () => {
  it('lists what each side has taken and adds up its value', () => {
    const game = new Chess();
    for (const move of ['e4', 'd5', 'exd5', 'Qxd5']) game.move(move);
    expect(capturedBy(game, 'w')).toEqual(['p']);
    expect(materialScore(['q', 'p'])).toBe(10);
  });
});
