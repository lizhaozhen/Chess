import { useEffect, useRef, useState } from 'react';
import type { Copy, Locale } from './i18n';
import { characterSets } from './pieceSets';
import type { PieceStyle } from './pieceSets';
import { themes } from './themes';
import type { ThemeId } from './themes';

type Props = {
  theme: ThemeId; locale: Locale; copy: Copy; onChange: (theme: ThemeId) => void;
  pieceStyle: PieceStyle; onPieceStyleChange: (style: PieceStyle) => void;
};

// A tiny 2×2 board in a theme's own colors. Setting data-theme here makes the
// colors inside come from that theme, not the current one.
function Swatch({ id }: { id: ThemeId }) {
  return (
    <span data-theme={id} className="grid h-9 w-9 shrink-0 grid-cols-2 overflow-hidden rounded-lg ring-2 ring-frame-1">
      <span className="bg-sq-light" /><span className="bg-sq-dark" /><span className="bg-sq-dark" /><span className="bg-sq-light" />
    </span>
  );
}

// Classic pieces or the theme's characters. Hidden for themes without characters.
function PieceStyleToggle({ theme, copy, pieceStyle, onPieceStyleChange }: Omit<Props, 'locale' | 'onChange'>) {
  if (!characterSets[theme]) return null;
  const options: [PieceStyle, string][] = [['classic', `♞ ${copy.classicPieces}`], ['characters', `${characterSets[theme]?.w.k} ${copy.characterPieces}`]];
  return (
    <div className="mt-3 flex items-center gap-2 border-t border-line px-1 pt-3">
      <span className="text-xs font-extrabold uppercase tracking-widest text-muted">{copy.pieceStyle}</span>
      <div className="ml-auto flex rounded-full bg-chip p-1 text-xs font-bold ring-1 ring-line">
        {options.map(([style, text]) => (
          <button type="button" key={style} aria-pressed={pieceStyle === style} onClick={() => onPieceStyleChange(style)} className={`rounded-full px-3 py-1.5 transition ${pieceStyle === style ? 'bg-accent text-ink' : 'text-muted hover:text-fg'}`}>{text}</button>
        ))}
      </div>
    </div>
  );
}

// Close the popup when clicking somewhere else or pressing Escape.
function useCloseOnOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) close(); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [open, close]);
  return ref;
}

export default function ThemePicker(props: Props) {
  const { theme, locale, copy, onChange } = props;
  const label = copy.theme;
  const [open, setOpen] = useState(false);
  const ref = useCloseOnOutside(open, () => setOpen(false));
  const current = themes.find((option) => option.id === theme) ?? themes[0];

  return (
    <div ref={ref} className="relative">
      <button type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${label}: ${current.name[locale]}`}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full bg-chip px-3 py-1.5 text-xs font-bold text-fg ring-1 ring-line transition hover:bg-chip-strong"
      >
        <span className="text-base leading-none">{current.icon}</span>
        <span className="hidden sm:inline">{current.name[locale]}</span>
        <span className={`text-muted transition ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <div role="menu" aria-label={label} className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw_-_1.5rem))] rounded-2xl bg-frame-in-2 p-3 shadow-2xl ring-1 ring-line">
          <p className="mb-2 px-1 text-xs font-extrabold uppercase tracking-widest text-muted">{label}</p>
          <div className="grid grid-cols-2 gap-2">
            {themes.map((option) => (
              <button type="button"
                key={option.id}
                role="menuitemradio"
                aria-checked={theme === option.id}
                aria-label={option.name[locale]}
                onClick={() => onChange(option.id)}
                className={`flex items-center gap-2 rounded-xl p-2 text-left text-sm font-bold transition ${theme === option.id ? 'bg-accent text-ink' : 'bg-chip text-fg hover:bg-chip-strong'}`}
              >
                <Swatch id={option.id} />
                <span className="min-w-0 leading-tight">{option.icon} {option.name[locale]}</span>
              </button>
            ))}
          </div>
          <PieceStyleToggle {...props} />
        </div>
      )}
    </div>
  );
}
