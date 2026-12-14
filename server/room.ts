import { DurableObject } from 'cloudflare:workers';
import type { Color } from 'chess.js';
import { parseClientMessage } from '../shared/protocol';
import type { ClientMessage, ServerMessage } from '../shared/protocol';
import { applyMove, claimSeat, emptyRoom, resign, viewFor } from '../shared/room';
import type { Result, RoomState } from '../shared/room';
import type { Env } from './index';

// What we remember about each connected page.
type Attachment = { playerId: string | null; seat: Color | null };

const maxConnections = 20;
const forgetAfterMs = 24 * 60 * 60 * 1000; // A game nobody touches for a day is deleted.

// One game. Cloudflare runs exactly one ChessRoom per game code, so every move goes through one place.
export class ChessRoom extends DurableObject<Env> {
  async fetch(): Promise<Response> {
    if (this.ctx.getWebSockets().length >= maxConnections) return new Response('Room is full', { status: 429 });
    const { 0: page, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ playerId: null, seat: null } satisfies Attachment);
    return new Response(null, { status: 101, webSocket: page });
  }

  async webSocketMessage(socket: WebSocket, data: string | ArrayBuffer) {
    const message = typeof data === 'string' ? parseClientMessage(data) : null;
    if (!message) return send(socket, { type: 'error', code: 'badMessage' });
    const room = (await this.ctx.storage.get<RoomState>('room')) ?? emptyRoom();
    const result = this.handle(socket, room, message);
    if (!result.ok) {
      send(socket, { type: 'error', code: result.error });
      return send(socket, this.stateFor(socket, room)); // Put the page back in step with the server.
    }
    await this.ctx.storage.put('room', result.room);
    await this.ctx.storage.setAlarm(Date.now() + forgetAfterMs);
    this.broadcast(result.room);
  }

  async webSocketClose(socket: WebSocket, code: number) {
    closeQuietly(socket, code);
    const room = await this.ctx.storage.get<RoomState>('room');
    if (room) this.broadcast(room, socket); // Tell the others this player went offline.
  }

  async webSocketError(socket: WebSocket) {
    await this.webSocketClose(socket, 1011);
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
    for (const socket of this.ctx.getWebSockets()) closeQuietly(socket, 1000);
  }

  private handle(socket: WebSocket, room: RoomState, message: ClientMessage): Result {
    const attachment = socket.deserializeAttachment() as Attachment;
    if (message.type === 'join') {
      const claimed = claimSeat(room, message.playerId, message.prefer);
      socket.serializeAttachment({ playerId: message.playerId, seat: claimed.seat } satisfies Attachment);
      return { ok: true, room: claimed.room };
    }
    if (!attachment.playerId) return { ok: false, error: 'notPlayer' };
    if (message.type === 'move') return applyMove(room, attachment.seat, message.ply, message.move);
    return resign(room, attachment.seat);
  }

  // Send everyone their own view of the room. `leaving` is a page that is closing right now.
  private broadcast(room: RoomState, leaving?: WebSocket) {
    const sockets = this.ctx.getWebSockets().filter((socket) => socket !== leaving);
    const online = onlineSeats(sockets);
    for (const socket of sockets) {
      const { playerId, seat } = socket.deserializeAttachment() as Attachment;
      if (playerId) send(socket, { type: 'state', room: viewFor(room, seat, online) });
    }
  }

  private stateFor(socket: WebSocket, room: RoomState): ServerMessage {
    const { seat } = socket.deserializeAttachment() as Attachment;
    return { type: 'state', room: viewFor(room, seat, onlineSeats(this.ctx.getWebSockets())) };
  }
}

// Which sides have a page connected.
function onlineSeats(sockets: WebSocket[]): Record<Color, boolean> {
  const online = { w: false, b: false };
  for (const socket of sockets) {
    const { seat } = socket.deserializeAttachment() as Attachment;
    if (seat) online[seat] = true;
  }
  return online;
}

function send(socket: WebSocket, message: ServerMessage) {
  try {
    socket.send(JSON.stringify(message));
  } catch {
    // The page has already gone; nothing to do.
  }
}

function closeQuietly(socket: WebSocket, code: number) {
  try {
    socket.close(code === 1005 || code === 1006 ? 1000 : code, 'Closing');
  } catch {
    // Already closed.
  }
}
