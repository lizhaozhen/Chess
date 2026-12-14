import type { ReactNode } from 'react';
import type { Chess, Color } from 'chess.js';
import type { Copy } from './i18n';

// `you` is the side this screen plays (null when two people share it).
// `ending` describes a game that ended without checkmate, such as a resignation.
type Outcome = { you: Color | null; ending: string | null };
type Props = Outcome & { game: Chess; copy: Copy; setup: ReactNode; actions: ReactNode; hints: string[] };

// The shared look of the big buttons under the status card.
export const actionButton = 'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40';

// When you play one side, a checkmate says who won in kid-friendly words.
function statusText(game: Chess, copy: Copy, { you, ending }: Outcome) {
  if (ending) return ending;
  const side = game.turn() === 'w' ? copy.white : copy.black;
  if (game.isCheckmate() && you) return game.turn() === you ? copy.youLose : copy.youWin;
  const status = game.isCheckmate() ? copy.checkmate : game.isDraw() ? copy.draw : game.isCheck() ? copy.check : copy.turn;
  return status.replace('{side}', side);
}

function StatusCard({ game, copy, outcome }: { game: Chess; copy: Copy; outcome: Outcome }) {
  const over = game.isGameOver() || outcome.ending !== null;
  const tone = over ? 'from-accent to-accent-dark text-ink' : game.isCheck() ? 'from-[#e0504a] to-[#9e2a2a] text-white' : 'from-chip-strong to-chip text-fg';
  return (
    <div className={`flex items-center gap-4 rounded-2xl bg-gradient-to-br p-4 ring-1 ring-line ${tone}`}>
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-well text-3xl">{over ? '🏆' : game.turn() === 'w' ? '♔' : '♚'}</span>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest opacity-70">{over ? copy.gameOver : copy.nowPlaying}</p>
        <p className="text-xl font-black">{statusText(game, copy, outcome)}</p>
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
          // biome-ignore lint/suspicious/noArrayIndexKey: each row is one move number, and rows are only added at the end
          <div key={index} className={`grid grid-cols-[2.2rem_1fr_1fr] rounded-md px-2 py-1 ${index % 2 ? 'bg-chip' : ''}`}>
            <span className="text-faint">{index + 1}.</span>
            {pair.map((san, side) => {
              const isLatest = index * 2 + side === history.length - 1;
              return <span key={side === 0 ? 'white' : 'black'} className={`font-semibold ${isLatest ? 'text-accent' : 'text-fg'}`}>{san}</span>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StatusPanel({ game, copy, you, ending, setup, actions, hints }: Props) {
  return (
    <aside className="flex flex-col gap-4 rounded-3xl bg-panel p-4 shadow-2xl ring-1 ring-line backdrop-blur-md">
      {setup}
      <StatusCard game={game} copy={copy} outcome={{ you, ending }} />
      <div className="grid grid-cols-2 gap-3">{actions}</div>
      <MoveList history={game.history()} copy={copy} />
      <ul className="space-y-1.5 text-xs leading-5 text-muted">
        {hints.map((hint) => <li key={hint}>{hint}</li>)}
      </ul>
    </aside>
  );
}
