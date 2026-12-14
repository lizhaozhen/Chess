import { useEffect, useState } from 'react';
import type { Color } from 'chess.js';
import { isRoomCode, roomCodeAlphabet, roomCodeLength } from '../../shared/protocol';

// Where the game server is. While developing it runs on this computer (`npm run server`);
// the published site gets its address from VITE_ONLINE_SERVER when it is built.
export function serverUrl(): string | null {
  const configured = import.meta.env.VITE_ONLINE_SERVER?.trim();
  if (configured) return configured.replace(/^http/, 'ws').replace(/\/$/, '');
  return import.meta.env.DEV ? `ws://${window.location.hostname}:8787` : null;
}

export function newRoomCode(random: (max: number) => number = randomBelow): string {
  return Array.from({ length: roomCodeLength }, () => roomCodeAlphabet[random(roomCodeAlphabet.length)]).join('');
}

function randomBelow(max: number) {
  return crypto.getRandomValues(new Uint32Array(1))[0] % max;
}

// The game code in a link like https://…/Chess/?game=K7P2QXAB, or null.
export function readRoomCode(search: string): string | null {
  const code = new URLSearchParams(search).get('game')?.toUpperCase() ?? '';
  return isRoomCode(code) ? code : null;
}

export function linkFor(code: string, page: Location = window.location): string {
  return `${page.origin}${page.pathname}?game=${code}`;
}

// A random id for this browser, so a page that reloads gets its seat back.
export function playerId(storage: Storage = localStorage): string {
  const saved = storage.getItem('chess-player-id');
  if (saved) return saved;
  const id = crypto.randomUUID();
  storage.setItem('chess-player-id', id);
  return id;
}

export type OnlineRoom = { code: string; prefer: Color | null };

// Which online game this page shows, kept in step with the address bar (and the Back button).
export function useOnlineRoom() {
  const [room, setRoom] = useState<OnlineRoom | null>(() => {
    const code = readRoomCode(window.location.search);
    return code ? { code, prefer: null } : null;
  });

  useEffect(() => {
    const onBack = () => {
      const code = readRoomCode(window.location.search);
      setRoom(code ? { code, prefer: null } : null);
    };
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, []);

  function create(prefer: Color) {
    const code = newRoomCode();
    window.history.pushState(null, '', `?game=${code}`);
    setRoom({ code, prefer });
  }

  function leave() {
    window.history.pushState(null, '', window.location.pathname);
    setRoom(null);
  }

  return { room, create, leave };
}
