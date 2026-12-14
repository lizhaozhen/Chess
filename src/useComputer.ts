import { useEffect, useRef, useState } from 'react';
import type { Chess, Color } from 'chess.js';
import type { EngineMove, Level } from './engine/search';

type Options = { game: Chess; level: Level | null; color: Color | null; onMove: (move: EngineMove) => void };

// Make the move feel natural: never answer faster than this.
const minimumThinkMs = 700;

function useWorker() {
  const ref = useRef<Worker | null>(null);
  useEffect(() => {
    const worker = new Worker(new URL('./engine/ai.worker.ts', import.meta.url), { type: 'module' });
    ref.current = worker;
    return () => worker.terminate();
  }, []);
  return ref;
}

// When it is the computer's turn, ask the background worker for a move and play it.
export function useComputer({ game, level, color, onMove }: Options) {
  const workerRef = useWorker();
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;
  const requestId = useRef(0);
  const [thinking, setThinking] = useState(false);
  const fen = game.fen();
  const isComputerTurn = level !== null && game.turn() === color && !game.isGameOver();

  useEffect(() => {
    const worker = workerRef.current;
    if (!isComputerTurn || !level || !worker) return;
    const id = ++requestId.current;
    const startedAt = performance.now();
    let timer = 0;
    const onMessage = (event: MessageEvent<{ id: number; move: EngineMove | null }>) => {
      if (event.data.id !== id || !event.data.move) return;
      const move = event.data.move;
      timer = window.setTimeout(() => { setThinking(false); onMoveRef.current(move); }, Math.max(0, minimumThinkMs - (performance.now() - startedAt)));
    };
    setThinking(true);
    worker.addEventListener('message', onMessage);
    worker.postMessage({ id, fen, level });
    return () => { worker.removeEventListener('message', onMessage); window.clearTimeout(timer); setThinking(false); };
  }, [fen, isComputerTurn, level, workerRef]);

  return { thinking: isComputerTurn && thinking, isComputerTurn };
}
