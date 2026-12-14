import type { ReactNode } from 'react';
import type { Chess, Color, Square } from 'chess.js';
import ChessBoard from './ChessBoard';
import PlayerBar from './PlayerBar';
import StatusPanel from './StatusPanel';
import type { CaptureEvent } from './chessUtils';
import type { Copy } from './i18n';
import type { CharacterSet } from './pieceSets';

export type Side = { color: Color; tag: string | null; thinking: boolean; presence?: 'online' | 'offline' | null };

type Props = {
  game: Chess; copy: Copy; characters: CharacterSet | null; burst: string[];
  board: { selected: Square | null; targets: Square[]; clickSquare: (square: Square) => void; capture: CaptureEvent | null; flipped: boolean };
  top: Side; bottom: Side;
  you: Color | null; ending: string | null; setup: ReactNode; actions: ReactNode; hints: string[];
};

// The board column with a player bar above and below, and the status panel beside it.
// Both the game on this screen and the online game use this layout.
export default function GameLayout({ game, copy, characters, burst, board, top, bottom, ...panel }: Props) {
  return (
    <section className="mx-auto mt-5 grid max-w-7xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="mx-auto flex w-full max-w-[min(900px,max(20rem,calc(100vh_-_12rem)))] flex-col gap-3">
        <PlayerBar game={game} copy={copy} characters={characters} {...top} />
        <ChessBoard
          game={game} selected={board.selected} targets={board.targets} onSquareClick={board.clickSquare} copy={copy}
          characters={characters} capture={board.capture} burst={burst} flipped={board.flipped}
        />
        <PlayerBar game={game} copy={copy} characters={characters} {...bottom} />
      </div>
      <StatusPanel game={game} copy={copy} {...panel} />
    </section>
  );
}
