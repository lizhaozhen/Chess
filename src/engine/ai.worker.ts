import { chooseMove } from './search';
import type { Level } from './search';

// Runs in a background thread, so the page stays smooth while the computer thinks.
type Request = { id: number; fen: string; level: Level };
const worker = self as unknown as {
  onmessage: (event: MessageEvent<Request>) => void;
  postMessage: (message: unknown) => void;
};

worker.onmessage = (event) => {
  const { id, fen, level } = event.data;
  worker.postMessage({ id, move: chooseMove(fen, level) });
};
