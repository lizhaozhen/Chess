import { useCallback, useEffect, useRef } from 'react';
import type { Color } from 'chess.js';
import type { ClientMessage, ErrorCode, RoomView, ServerMessage } from '../../shared/protocol';
import { playerId } from './roomLink';

export type LinkStatus = 'connecting' | 'open' | 'reconnecting';

type Handlers = { onState: (room: RoomView) => void; onError: (code: ErrorCode) => void; onStatus: (status: LinkStatus) => void };

// Keep a WebSocket to the game open. If it drops, try again after 1, 2, 4… (at most 10) seconds.
function connectRoom(url: string, join: ClientMessage, handlers: () => Handlers) {
  let socket: WebSocket | null = null;
  let stopped = false;
  let attempt = 0;
  let timer = 0;

  function open() {
    const current = new WebSocket(url);
    socket = current;
    current.onopen = () => {
      attempt = 0;
      handlers().onStatus('open');
      current.send(JSON.stringify(join)); // Say who we are first; the server answers with the game.
    };
    current.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as ServerMessage;
      if (message.type === 'state') handlers().onState(message.room);
      else handlers().onError(message.code);
    };
    current.onclose = () => {
      if (stopped) return;
      handlers().onStatus('reconnecting');
      timer = window.setTimeout(open, Math.min(10_000, 1000 * 2 ** attempt++));
    };
  }

  open();
  return {
    send(message: ClientMessage) {
      if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
    },
    close() {
      stopped = true;
      window.clearTimeout(timer);
      socket?.close();
    },
  };
}

// Connect to one game for as long as the page shows it. Returns a function that sends a message.
export function useRoomConnection(server: string, code: string, prefer: Color | null, handlers: Handlers) {
  const latest = useRef(handlers);
  latest.current = handlers;
  const connection = useRef<ReturnType<typeof connectRoom> | null>(null);

  useEffect(() => {
    latest.current.onStatus('connecting');
    const join: ClientMessage = { type: 'join', playerId: playerId(), prefer };
    const current = connectRoom(`${server}/room/${code}`, join, () => latest.current);
    connection.current = current;
    return () => current.close();
  }, [server, code, prefer]);

  return useCallback((message: ClientMessage) => connection.current?.send(message), []);
}
