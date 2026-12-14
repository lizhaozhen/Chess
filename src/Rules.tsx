import type { PieceSymbol } from 'chess.js';
import type { Copy } from './i18n';
import type { CharacterSet } from './pieceSets';
import { pieceImage } from './chessUtils';

const pieceTypes: PieceSymbol[] = ['k', 'q', 'r', 'b', 'n', 'p'];

export default function Rules({ copy, characters }: { copy: Copy; characters: CharacterSet | null }) {
  return (
    <section className="mx-auto mt-14 max-w-6xl border-t border-line pt-10">
      <div className="mb-6 max-w-2xl">
        <p className="mb-2 text-xs font-extrabold tracking-[0.25em] text-accent">CHESS GUIDE</p>
        <h2 className="font-title text-2xl font-black text-heading sm:text-3xl">{copy.rulesHeading}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{copy.rulesIntro}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {copy.pieces.map((piece, index) => (
          <article key={piece.name} className="flex gap-3 rounded-2xl bg-panel p-4 ring-1 ring-line transition hover:bg-chip-strong hover:ring-accent/40">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sq-light to-sq-dark">
              <img src={pieceImage({ color: 'w', type: pieceTypes[index] })} alt="" className="h-9 w-9 drop-shadow" />
            </span>
            <div><h3 className="font-extrabold text-accent">{piece.name}{characters && <span className="ml-2 text-lg">{characters.w[pieceTypes[index]]} {characters.b[pieceTypes[index]]}</span>}</h3><p className="mt-1 text-sm leading-5 text-soft">{piece.move}</p></div>
          </article>
        ))}
      </div>
      <div className="mt-5 rounded-2xl bg-panel p-5 ring-1 ring-line sm:p-6">
        <h3 className="mb-3 font-extrabold text-accent">{copy.basicsHeading}</h3>
        <ul className="grid gap-3 text-sm leading-6 text-soft sm:grid-cols-2">
          {copy.basics.map((rule) => <li key={rule} className="flex gap-2"><span className="text-accent">◆</span><span>{rule}</span></li>)}
        </ul>
      </div>
    </section>
  );
}
