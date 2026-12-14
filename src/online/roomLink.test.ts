import { describe, expect, it } from 'vitest';
import { isRoomCode } from '../../shared/protocol';
import { linkFor, newRoomCode, playerId, readRoomCode } from './roomLink';

describe('game links', () => {
  it('makes valid game codes', () => {
    for (let i = 0; i < 50; i++) expect(isRoomCode(newRoomCode())).toBe(true);
    expect(newRoomCode(() => 0)).toBe('22222222');
  });

  it('reads the code from the address, ignoring case and junk', () => {
    expect(readRoomCode('?game=k7p2qxab')).toBe('K7P2QXAB');
    expect(readRoomCode('?game=nope')).toBeNull();
    expect(readRoomCode('')).toBeNull();
  });

  it('builds a link to the same page', () => {
    const page = { origin: 'https://lizhaozhen.github.io', pathname: '/Chess/' } as Location;
    expect(linkFor('K7P2QXAB', page)).toBe('https://lizhaozhen.github.io/Chess/?game=K7P2QXAB');
  });

  it('remembers the player id', () => {
    const saved = new Map<string, string>();
    const storage = { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) } as unknown as Storage;
    expect(playerId(storage)).toBe(playerId(storage));
  });
});
