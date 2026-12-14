import { describe, expect, it } from 'vitest';
import { applyMove, claimSeat, emptyRoom, resign, viewFor } from './room';
import type { RoomState } from './room';

// A room where Alice plays White and Bob plays Black.
function seated(): RoomState {
  const alice = claimSeat(emptyRoom(), 'alice', 'w').room;
  return claimSeat(alice, 'bob', null).room;
}

function play(room: RoomState, ...moves: [string, string][]) {
  return moves.reduce((current, [from, to], index) => {
    const result = applyMove(current, index % 2 === 0 ? 'w' : 'b', current.moves.length, { from, to });
    if (!result.ok) throw new Error(result.error);
    return result.room;
  }, room);
}

describe('claimSeat', () => {
  it('gives the first player the side they asked for and the friend the other side', () => {
    const first = claimSeat(emptyRoom(), 'alice', 'b');
    expect(first.seat).toBe('b');
    expect(claimSeat(first.room, 'bob', null).seat).toBe('w');
  });

  it('gives a returning player their old seat back', () => {
    expect(claimSeat(seated(), 'bob', 'w').seat).toBe('b');
  });

  it('lets a third person only watch', () => {
    const third = claimSeat(seated(), 'carol', 'w');
    expect(third.seat).toBeNull();
    expect(third.room.seats).toEqual({ w: 'alice', b: 'bob' });
  });
});

describe('applyMove', () => {
  it('adds a legal move', () => {
    const result = applyMove(seated(), 'w', 0, { from: 'e2', to: 'e4' });
    expect(result.ok && result.room.moves).toEqual([{ from: 'e2', to: 'e4' }]);
  });

  it('waits until both players are here', () => {
    const alone = claimSeat(emptyRoom(), 'alice', 'w').room;
    expect(applyMove(alone, 'w', 0, { from: 'e2', to: 'e4' })).toEqual({ ok: false, error: 'waiting' });
  });

  it('turns away the wrong side, an illegal move, an old move and a watcher', () => {
    const room = seated();
    expect(applyMove(room, 'b', 0, { from: 'e7', to: 'e5' })).toEqual({ ok: false, error: 'notYourTurn' });
    expect(applyMove(room, 'w', 0, { from: 'e2', to: 'e5' })).toEqual({ ok: false, error: 'illegal' });
    expect(applyMove(room, 'w', 3, { from: 'e2', to: 'e4' })).toEqual({ ok: false, error: 'stale' });
    expect(applyMove(room, null, 0, { from: 'e2', to: 'e4' })).toEqual({ ok: false, error: 'notPlayer' });
  });

  it('stops after checkmate', () => {
    const mated = play(seated(), ['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']); // Fool's mate.
    expect(applyMove(mated, 'w', 4, { from: 'a2', to: 'a3' })).toEqual({ ok: false, error: 'gameOver' });
  });
});

describe('resign', () => {
  it('ends the game for the side that gives up', () => {
    const result = resign(seated(), 'b');
    expect(result.ok && result.room.resigned).toBe('b');
    if (result.ok) expect(applyMove(result.room, 'w', 0, { from: 'e2', to: 'e4' })).toEqual({ ok: false, error: 'gameOver' });
  });

  it('cannot be done by a watcher', () => {
    expect(resign(seated(), null)).toEqual({ ok: false, error: 'notPlayer' });
  });
});

describe('viewFor', () => {
  it('shows seats without revealing player ids', () => {
    const view = viewFor(seated(), 'w', { w: true, b: false });
    expect(view.seats).toEqual({ w: { taken: true, online: true }, b: { taken: true, online: false } });
    expect(JSON.stringify(view)).not.toContain('alice');
  });
});
