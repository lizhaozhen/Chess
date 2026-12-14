import type { Color } from 'chess.js';
import type { Copy, Locale } from './i18n';
import { opponents } from './opponents';
import type { GameSettings, OpponentId } from './opponents';

type Props = {
  settings: GameSettings; locale: Locale; copy: Copy;
  onOpponentChange: (opponent: OpponentId) => void;
  onSideChange: (color: Color) => void;
};

// Choose who to play against, and (against the computer) which side you take.
export default function OpponentPicker({ settings, locale, copy, onOpponentChange, onSideChange }: Props) {
  const current = opponents.find((item) => item.id === settings.opponent) ?? opponents[0];
  const pill = (active: boolean) => `rounded-xl px-2 py-2 text-sm font-bold transition ${active ? 'bg-accent text-ink shadow' : 'bg-chip text-fg hover:bg-chip-strong'}`;
  return (
    <div className="rounded-2xl bg-well p-3 ring-1 ring-line">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-muted">{copy.opponent}</p>
      <div className="grid grid-cols-4 gap-2">
        {opponents.map((item) => (
          <button type="button" key={item.id} title={item.name[locale]} aria-pressed={settings.opponent === item.id} onClick={() => onOpponentChange(item.id)} className={`${pill(settings.opponent === item.id)} flex flex-col items-center gap-0.5`}>
            <span className="text-2xl leading-none">{item.icon}</span>
            <span className="text-[11px] leading-tight">{item.name[locale]}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">{current.hint[locale]}</p>
      {settings.opponent !== 'human' && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs font-extrabold text-muted">{copy.playAs}</span>
          {(['w', 'b'] as const).map((color) => (
            <button type="button" key={color} aria-pressed={settings.humanColor === color} onClick={() => onSideChange(color)} className={`${pill(settings.humanColor === color)} flex-1`}>
              {color === 'w' ? `♔ ${copy.white}` : `♚ ${copy.black}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
