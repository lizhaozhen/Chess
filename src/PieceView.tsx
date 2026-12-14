import type { Piece } from 'chess.js';
import { pieceImage } from './chessUtils';
import type { CharacterSet } from './pieceSets';

type Props = { piece: Piece; characters: CharacterSet | null; className?: string; badge?: boolean };

// White characters sit on a light disc, black ones on a dark disc, so you can always tell the sides apart.
const discs = {
  w: 'bg-[radial-gradient(circle_at_35%_30%,#ffffff,#e6e0d4)] shadow-[0_0_0_4cqw_#ffffff,0_0_0_7cqw_rgba(0,0,0,0.35),0_6cqw_8cqw_rgba(0,0,0,0.3)]',
  b: 'bg-[radial-gradient(circle_at_35%_30%,#9a95b4,#4a4660)] shadow-[0_0_0_4cqw_#2a2738,0_0_0_7cqw_rgba(255,255,255,0.55),0_6cqw_8cqw_rgba(0,0,0,0.35)]',
};

// One chess piece: the classic artwork, or the theme's character with a small classic badge
// in the corner so kids still learn which piece it really is.
export default function PieceView({ piece, characters, className = '', badge = true }: Props) {
  if (!characters) {
    return <img draggable="false" src={pieceImage(piece)} alt="" className={`select-none object-contain ${className}`} />;
  }
  return (
    <span className={`relative block select-none [container-type:inline-size] ${className}`}>
      <span className={`absolute inset-[8%] grid place-items-center rounded-full ${discs[piece.color]}`}>
        <span className="text-[56cqw] leading-none">{characters[piece.color][piece.type]}</span>
      </span>
      {badge && (
        <span className="absolute bottom-0 right-0 grid h-[38%] w-[38%] place-items-center rounded-full bg-white shadow-[0_0_0_3cqw_rgba(0,0,0,0.25)]">
          <img draggable="false" src={pieceImage(piece)} alt="" className="h-[85%] w-[85%] object-contain" />
        </span>
      )}
    </span>
  );
}
