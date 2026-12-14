import { describe, expect, it } from 'vitest';
import { isRoomCode, parseClientMessage } from './protocol';

const parse = (value: unknown) => parseClientMessage(JSON.stringify(value));

describe('parseClientMessage', () => {
  it('reads the three kinds of message', () => {
    expect(parse({ type: 'join', playerId: 'player-1234', prefer: 'b' })).toEqual({ type: 'join', playerId: 'player-1234', prefer: 'b' });
    expect(parse({ type: 'move', ply: 2, move: { from: 'e7', to: 'e8', promotion: 'q' } })).toEqual({ type: 'move', ply: 2, move: { from: 'e7', to: 'e8', promotion: 'q' } });
    expect(parse({ type: 'resign' })).toEqual({ type: 'resign' });
  });

  it('treats an unknown side as no preference', () => {
    expect(parse({ type: 'join', playerId: 'player-1234', prefer: 'red' })).toEqual({ type: 'join', playerId: 'player-1234', prefer: null });
  });

  it('ignores anything broken or unexpected', () => {
    expect(parseClientMessage('not json')).toBeNull();
    expect(parseClientMessage('null')).toBeNull();
    expect(parse({ type: 'move', ply: -1, move: { from: 'e2', to: 'e4' } })).toBeNull();
    expect(parse({ type: 'move', ply: 0, move: { from: 'e9', to: 'e4' } })).toBeNull();
    expect(parse({ type: 'move', ply: 0, move: { from: 'e2', to: 'e4', promotion: 'k' } })).toBeNull();
    expect(parse({ type: 'join', playerId: 'x' })).toBeNull();
    expect(parse({ type: 'dance' })).toBeNull();
    expect(parseClientMessage(`"${'a'.repeat(600)}"`)).toBeNull();
  });
});

describe('isRoomCode', () => {
  it('accepts 8 easy-to-read characters only', () => {
    expect(isRoomCode('K7P2QXAB')).toBe(true);
    expect(isRoomCode('K7P2QXA')).toBe(false);
    expect(isRoomCode('K7P2QXA0')).toBe(false); // 0 looks like O, so it is never used.
    expect(isRoomCode('k7p2qxab')).toBe(false);
  });
});
