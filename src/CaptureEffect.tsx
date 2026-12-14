import type { CSSProperties } from 'react';
import type { CaptureEvent } from './chessUtils';
import PieceView from './PieceView';
import type { CharacterSet } from './pieceSets';

type Props = { event: CaptureEvent; flipped: boolean; burst: string[]; characters: CharacterSet | null; cheer: string };

const files = 'abcdefgh';
const particleCount = 10;

// Spread the particles in a circle, each flying a slightly different distance.
function particleStyle(index: number): CSSProperties {
  const angle = (index / particleCount) * Math.PI * 2 + 0.3;
  const distance = 110 + (index % 3) * 30;
  return {
    '--dx': `${Math.cos(angle) * distance}cqw`,
    '--dy': `${Math.sin(angle) * distance}cqw`,
    '--spin': `${index % 2 ? 200 : -200}deg`,
    animationDelay: `${(index % 3) * 40}ms`,
  } as CSSProperties;
}

// Drawn on top of the board, over the square where a piece was captured.
export default function CaptureEffect({ event, flipped, burst, characters, cheer }: Props) {
  const column = flipped ? 7 - files.indexOf(event.square[0]) : files.indexOf(event.square[0]);
  const row = flipped ? Number(event.square[1]) - 1 : 8 - Number(event.square[1]);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-30 h-[12.5%] w-[12.5%] [container-type:size]"
      style={{ left: `${column * 12.5}%`, top: `${row * 12.5}%` }}
    >
      <span className="capture-ring absolute inset-[10%] rounded-full" />
      <div className="capture-victim absolute inset-[6%]">
        <PieceView piece={event.piece} characters={characters} badge={false} className="h-full w-full" />
      </div>
      {Array.from({ length: particleCount }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a fixed set of particles that never changes order
        <span key={index} className="capture-particle absolute left-1/2 top-1/2 text-[50cqw] leading-none" style={particleStyle(index)}>
          {burst[index % burst.length]}
        </span>
      ))}
      <span className="capture-cheer absolute left-1/2 top-0 whitespace-nowrap rounded-full bg-accent px-[18cqw] py-[6cqw] text-[26cqw] font-black text-ink shadow-lg">
        {cheer}
      </span>
    </div>
  );
}
