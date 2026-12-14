import { useState } from 'react';
import ChessBoard from './ChessBoard';
import Header from './Header';
import OpponentPicker from './OpponentPicker';
import PlayerBar from './PlayerBar';
import Rules from './Rules';
import StatusPanel from './StatusPanel';
import ThemePicker from './ThemePicker';
import { translations } from './i18n';
import type { Locale } from './i18n';
import { useAppearance } from './useAppearance';
import { useMatch } from './useMatch';

// The board grows to fill the screen height, leaving room for the header and player bars.
const boardColumn = 'mx-auto flex w-full max-w-[min(900px,max(20rem,calc(100vh_-_12rem)))] flex-col gap-3';

export default function App() {
  const [locale, setLocale] = useState<Locale>('zh');
  const copy = translations[locale];
  const look = useAppearance();
  const match = useMatch(locale, copy);
  const { game, settings } = match;
  const characters = look.characters;

  const setup = (
    <OpponentPicker
      settings={settings} locale={locale} copy={copy}
      onOpponentChange={(opponent) => match.changeSettings({ ...settings, opponent })}
      onSideChange={(humanColor) => match.changeSettings({ ...settings, humanColor })}
    />
  );

  return (
    <main lang={locale === 'zh' ? 'zh-Hans' : 'en'} className="min-h-screen px-3 py-5 text-fg sm:px-8 sm:py-6">
      <Header
        locale={locale} copy={copy} onChange={setLocale} muted={look.muted} onToggleSound={look.toggleSound} icon={look.currentTheme.icon}
        themeControl={<ThemePicker theme={look.theme} locale={locale} copy={copy} onChange={look.setTheme} pieceStyle={look.pieceStyle} onPieceStyleChange={look.setPieceStyle} />}
      />
      <section className="mx-auto mt-5 grid max-w-7xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={boardColumn}>
          <PlayerBar game={game} copy={copy} characters={characters} {...match.top} />
          <ChessBoard
            game={game} selected={match.selected} targets={match.targets} onSquareClick={match.clickSquare} copy={copy}
            characters={characters} capture={match.capture} burst={look.currentTheme.burst} flipped={match.flipped}
          />
          <PlayerBar game={game} copy={copy} characters={characters} {...match.bottom} />
        </div>
        <StatusPanel game={game} copy={copy} computer={match.computer} canUndo={match.canUndo} onUndo={match.undo} onRestart={match.restart} setup={setup} />
      </section>
      <Rules copy={copy} characters={characters} />
      <footer className="mx-auto mt-10 max-w-5xl text-center text-xs text-faint">{copy.footer} <span className="text-accent">♛</span></footer>
    </main>
  );
}
