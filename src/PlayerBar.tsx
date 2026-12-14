import type { Chess, Color } from 'chess.js';
import type { Copy } from './i18n';
import { capturedBy, materialScore, pieceImage } from './chessUtils';
import PieceView from './PieceView';
import type { CharacterSet } from './pieceSets';

type Props = { game: Chess; color: Color; copy: Copy; characters: CharacterSet | null; tag: string | null; thinking: boolean; presence?: 'online' | 'offline' | null };

// One player's strip above or below the board: name, whose turn, captured pieces.
export default function PlayerBar({ game, color, copy, characters, tag, thinking, presence = null }: Props) {
  const opponent: Color = color === 'w' ? 'b' : 'w';
  const captured = capturedBy(game, color);
  const lead = materialScore(captured) - materialScore(capturedBy(game, opponent));
  const isActive = game.turn() === color && !game.isGameOver();
  const name = color === 'w' ? copy.white : copy.black;

  return (
    <div className={`flex h-12 items-center gap-3 rounded-xl px-3 transition-colors ${isActive ? 'bg-chip-strong ring-1 ring-accent/60' : 'bg-chip'}`}>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${color === 'w' ? 'bg-sq-light' : 'bg-frame-in-2'} ring-1 ring-line`}>
        {characters ? <span className="text-2xl leading-none">{characters[color].k}</span> : <img src={pieceImage({ color, type: 'k' })} alt="" className="h-7 w-7" />}
      </span>
      <span className="font-extrabold text-fg">{name}</span>
      {presence && <span title={presence} className={`h-2.5 w-2.5 shrink-0 rounded-full ${presence === 'online' ? 'bg-emerald-400' : 'bg-faint'}`} />}
      {tag && <span className="truncate rounded-full bg-chip px-2 py-0.5 text-xs font-bold text-muted ring-1 ring-line">{tag}</span>}
      {thinking && <span className="animate-pulse text-xs font-bold text-accent">{copy.thinking}</span>}
      {isActive && <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" /></span>}
      <div className="ml-auto flex min-w-0 items-center">
        <div className="flex -space-x-2 overflow-hidden">
          {captured.map((type, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the same piece type can appear twice, and the list only grows
            <span key={index} title={copy.pieceNames[type]}><PieceView piece={{ color: opponent, type }} characters={characters} badge={false} className="h-6 w-6 drop-shadow" /></span>
          ))}
        </div>
        {lead > 0 && <span className="ml-2 text-sm font-black text-accent">+{lead}</span>}
      </div>
    </div>
  );
}
