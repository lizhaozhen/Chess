import type { Color } from 'chess.js';
import type { Copy } from '../i18n';
import type { OnlineCopy } from './onlineCopy';

type Props = { copy: Copy; text: OnlineCopy; available: boolean; onCreate: (side: Color) => void };

const pick = (): Color => (Math.random() < 0.5 ? 'w' : 'b');

// The card that starts an online game: choose a side and a game link is made.
export default function OnlineInvite({ copy, text, available, onCreate }: Props) {
  const button = 'flex-1 rounded-xl bg-chip px-2 py-2 text-sm font-bold text-fg transition hover:bg-chip-strong disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div className="rounded-2xl bg-well p-3 ring-1 ring-line">
      <p className="text-sm font-extrabold text-fg">{text.inviteTitle}</p>
      <p className="mt-1 text-xs text-muted">{available ? text.inviteHint : text.unavailable}</p>
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={!available} onClick={() => onCreate('w')} className={button}>♔ {copy.white}</button>
        <button type="button" disabled={!available} onClick={() => onCreate('b')} className={button}>♚ {copy.black}</button>
        <button type="button" disabled={!available} onClick={() => onCreate(pick())} className={button}>🎲 {text.random}</button>
      </div>
    </div>
  );
}
