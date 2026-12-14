import type { ReactNode } from 'react';
import type { Copy, Locale } from './i18n';

type Props = {
  locale: Locale; copy: Copy; onChange: (language: Locale) => void;
  muted: boolean; onToggleSound: () => void;
  icon: string; themeControl: ReactNode; mode: string;
};

export default function Header({ locale, copy, onChange, muted, onToggleSound, icon, themeControl, mode }: Props) {
  return (
    <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent-light to-accent-dark text-2xl text-ink shadow-lg shadow-accent/20">{icon}</span>
        <div>
          <p className="bg-gradient-to-r from-heading to-accent bg-clip-text font-title text-xl font-black tracking-wide text-transparent sm:text-2xl">{copy.title}</p>
          <p className="text-xs font-semibold text-faint">● {mode}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {themeControl}
        <button type="button"
          onClick={onToggleSound}
          aria-label={muted ? copy.soundOff : copy.soundOn}
          title={muted ? copy.soundOff : copy.soundOn}
          className={`grid h-9 w-9 place-items-center rounded-full ring-1 ring-line transition hover:bg-chip-strong ${muted ? 'bg-chip text-faint' : 'bg-accent/15 text-accent'}`}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <fieldset aria-label="Language" className="flex rounded-full bg-chip p-1 text-xs font-bold ring-1 ring-line">
          {(['zh', 'en'] as const).map((language) => (
            <button type="button"
              key={language}
              aria-pressed={locale === language}
              onClick={() => onChange(language)}
              className={`rounded-full px-3 py-1.5 transition ${locale === language ? 'bg-accent text-ink' : 'text-muted hover:text-fg'}`}
            >
              {language === 'zh' ? '中文' : 'English'}
            </button>
          ))}
        </fieldset>
      </div>
    </header>
  );
}
