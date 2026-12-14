import type { ReactNode } from 'react';
import type { Chess, Color } from 'chess.js';
import type { Copy } from './i18n';

type Props = {
  game: Chess; copy: Copy; computer: Color | null; setup: ReactNode;
  canUndo: boolean; onUndo: () => void; onRestart: () => void;
};

// Against the computer, a checkmate says who won in kid-friendly words.
function statusText(game: Chess, copy: Copy, computer: Color | null) {
  const side = game.turn() === 'w' ? copy.white : copy.black;
  if (game.isCheckmate() && computer) return game.turn() === computer ? copy.youWin : copy.youLose;
  const status = game.isCheckmate() ? copy.checkmate : game.isDraw() ? copy.draw : game.isCheck() ? copy.check : copy.turn;
  return status.replace('{side}', side);
}

function StatusCard({ game, copy, computer }: { game: Chess; copy: Copy; computer: Color | null }) {
  const tone = game.isGameOver() ? 'from-accent to-accent-dark text-ink' : game.isCheck() ? 'from-[#e0504a] to-[#9e2a2a] text-white' : 'from-chip-strong to-chip text-fg';
  return (
    <div className={`flex items-center gap-4 rounded-2xl bg-gradient-to-br p-4 ring-1 ring-line ${tone}`}>
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-well text-3xl">{game.isGameOver() ? '🏆' : game.turn() === 'w' ? '♔' : '♚'}</span>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest opacity-70">{game.isGameOver() ? copy.gameOver : copy.nowPlaying}</p>
        <p className="text-xl font-black">{statusText(game, copy, computer)}</p>
      </div>
    </div>
  );
}

function MoveList({ history, copy }: { history: string[]; copy: Copy }) {
  const rows = Array.from({ length: Math.ceil(history.length / 2) }, (_, index) => history.slice(index * 2, index * 2 + 2));
  return (
    <div className="rounded-2xl bg-well p-4 ring-1 ring-line">
      <div className="flex items-center justify-between border-b border-line pb-2">
        <h2 className="font-extrabold text-fg">{copy.moveList}</h2>
        <span className="text-xs text-muted">{history.length} {copy.moveCount}</span>
      </div>
      <div className="mt-2 max-h-56 overflow-auto pr-1 text-sm">
        {rows.length === 0 && <p className="py-8 text-center text-xs text-faint">{copy.emptyMoves}</p>}
        {rows.map((pair, index) => (
          <div key={index} className={`grid grid-cols-[2.2rem_1fr_1fr] rounded-md px-2 py-1 ${index % 2 ? 'bg-chip' : ''}`}>
            <span className="text-faint">{index + 1}.</span>
            {pair.map((san, side) => {
              const isLatest = index * 2 + side === history.length - 1;
              return <span key={side} className={`font-semibold ${isLatest ? 'text-accent' : 'text-fg'}`}>{san}</span>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StatusPanel({ game, copy, computer, setup, canUndo, onUndo, onRestart }: Props) {
  const button = 'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <aside className="flex flex-col gap-4 rounded-3xl bg-panel p-4 shadow-2xl ring-1 ring-line backdrop-blur-md">
      {setup}
      <StatusCard game={game} copy={copy} computer={computer} />
      <div className="grid grid-cols-2 gap-3">
        <button onClick={onUndo} disabled={!canUndo} className={`${button} bg-gradient-to-b from-accent-light to-accent-dark text-ink shadow-lg shadow-accent-dark/20 enabled:hover:brightness-110`}>↶ {copy.undo}</button>
        <button onClick={onRestart} className={`${button} bg-chip-strong text-fg ring-1 ring-line hover:bg-chip-strong`}>↻ {copy.restart}</button>
      </div>
      <MoveList history={game.history()} copy={copy} />
      <ul className="space-y-1.5 text-xs leading-5 text-muted">
        <li>♟ {copy.instruction}</li>
        <li>↶ {copy.undoHint}</li>
        <li>♛ {copy.tip}</li>
      </ul>
    </aside>
  );
}
