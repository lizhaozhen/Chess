import { isRoomCode } from '../shared/protocol';
import { isAllowedOrigin } from '../shared/origins';
export { ChessRoom } from './room';

export type Env = { ROOMS: DurableObjectNamespace; ALLOWED_ORIGINS: string };

// The front door of the game server. Each game lives at /room/<code> and is handled by its own ChessRoom.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/') return new Response('Family chess game server is running.');
    const match = url.pathname.match(/^\/room\/([^/]+)$/);
    if (!match || !isRoomCode(match[1])) return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    if (!isAllowedOrigin(request.headers.get('Origin'), env.ALLOWED_ORIGINS)) return new Response('Forbidden', { status: 403 });
    const room = env.ROOMS.get(env.ROOMS.idFromName(match[1]));
    return room.fetch(request);
  },
} satisfies ExportedHandler<Env>;
