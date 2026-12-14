import { useEffect, useRef } from 'react';
import type { Chess, Piece, Square } from 'chess.js';
import type { Copy } from './i18n';
import CaptureEffect from './CaptureEffect';
import { checkedKing } from './chessUtils';
import type { CaptureEvent } from './chessUtils';
import PieceView from './PieceView';
import type { CharacterSet } from './pieceSets';

type Props = {
  game: Chess;
  selected: Square | null;
  targets: Square[];
  onSquareClick: (square: Square) => void;
  copy: Copy;
  characters: CharacterSet | null;
  capture: CaptureEvent | null;
  burst: string[];
  flipped: boolean;
};

type CellInfo = {
  square: Square;
  piece: Piece | null;
  isLight: boolean;
  isSelected: boolean;
  isTarget: boolean;
  isLastMove: boolean;
  isCheck: boolean;
  rankLabel: string | null;
  fileLabel: string | null;
};

const files = 'abcdefgh';

function Highlights({ cell }: { cell: CellInfo }) {
  return (
    <>
      {cell.isLastMove && <span className="absolute inset-0 bg-hl-last/45" />}
      {cell.isSelected && <span className="absolute inset-0 bg-hl-select/60 shadow-[inset_0_0_0_4px_rgba(255,236,170,0.9)]" />}
      {cell.isCheck && <span className="absolute inset-0 bg-[radial-gradient(circle,_#ff3b3b_0%,_rgba(220,38,38,0.65)_35%,_transparent_75%)]" />}
      {cell.isTarget && !cell.piece && <span className="absolute z-20 h-[28%] w-[28%] rounded-full bg-hint/30" />}
      {cell.isTarget && cell.piece && <span className="absolute inset-[4%] z-20 rounded-full border-[5px] border-hint/35" />}
    </>
  );
}

function SquareCell({ cell, props }: { cell: CellInfo; props: Props }) {
  const { square, piece, isLight } = cell;
  const label = piece ? `${square} ${piece.color === 'w' ? props.copy.white : props.copy.black} ${props.copy.pieceNames[piece.type]}` : square;
  const labelColor = isLight ? 'text-sq-light-label' : 'text-sq-dark-label';
  return (
    <button type="button"
      aria-label={label}
      onClick={() => props.onSquareClick(square)}
      className={`group relative flex aspect-square items-center justify-center ${isLight ? 'bg-sq-light' : 'bg-sq-dark'} ${cell.isTarget ? 'cursor-pointer' : ''}`}
    >
      <Highlights cell={cell} />
      {cell.rankLabel && <span className={`absolute left-1 top-0.5 z-10 text-[10px] font-black sm:text-xs ${labelColor}`}>{cell.rankLabel}</span>}
      {cell.fileLabel && <span className={`absolute bottom-0.5 right-1 z-10 text-[10px] font-black sm:text-xs ${labelColor}`}>{cell.fileLabel}</span>}
      {piece && (
        <PieceView
          piece={piece}
          characters={props.characters}
          className="pointer-events-none relative z-10 h-[88%] w-[88%] [filter:var(--piece-filter)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105"
        />
      )}
    </button>
  );
}

function buildCells(props: Props): CellInfo[] {
  const lastMove = props.game.history({ verbose: true }).at(-1);
  const checkSquare = checkedKing(props.game);
  const cells = props.game.board().flatMap((rank, row) => rank.map((piece, column) => {
    const square = `${files[column]}${8 - row}` as Square;
    return {
      square,
      piece,
      isLight: (row + column) % 2 === 0,
      isSelected: props.selected === square,
      isTarget: props.targets.includes(square),
      isLastMove: lastMove?.from === square || lastMove?.to === square,
      isCheck: checkSquare === square,
    };
  }));
  // Playing Black? Turn the board around so your pieces are at the bottom.
  const shown = props.flipped ? cells.reverse() : cells;
  // Coordinates go along the left edge and bottom edge of the board as you see it.
  return shown.map((cell, index) => ({
    ...cell,
    rankLabel: index % 8 === 0 ? cell.square[1] : null,
    fileLabel: index >= 56 ? cell.square[0] : null,
  }));
}

const shake = [
  { transform: 'translate(0, 0)' }, { transform: 'translate(-5px, 2px)' }, { transform: 'translate(5px, -2px)' },
  { transform: 'translate(-3px, 1px)' }, { transform: 'translate(0, 0)' },
];

// Give the board a little shake whenever a piece is captured.
function useShakeOnCapture(captureId: number | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!captureId || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ref.current?.animate(shake, { duration: 320, easing: 'ease-out' });
  }, [captureId]);
  return ref;
}

export default function ChessBoard(props: Props) {
  const boardRef = useShakeOnCapture(props.capture?.id);
  return (
    <div className="rounded-[22px] bg-gradient-to-br from-frame-1 via-frame-2 to-frame-3 p-[6px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75),0_0_60px_-10px_rgb(var(--glow)/0.45)]">
      <div className="rounded-2xl bg-gradient-to-br from-frame-in-1 to-frame-in-2 p-2 sm:p-3">
        <div ref={boardRef} className="relative">
          {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot lay out the 8×8 grid reliably */}
          <div role="group" aria-label={props.copy.boardLabel} className="grid grid-cols-8 overflow-hidden rounded-lg ring-1 ring-black/40">
            {buildCells(props).map((cell) => <SquareCell key={cell.square} cell={cell} props={props} />)}
          </div>
          {props.capture && (
            <CaptureEffect key={props.capture.id} event={props.capture} flipped={props.flipped} burst={props.burst} characters={props.characters} cheer={props.copy.captureCheer} />
          )}
        </div>
      </div>
    </div>
  );
}
