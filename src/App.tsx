import { useState } from 'react';
import ChessBoard from './ChessBoard';
import Header from './Header';
import PlayerBar from './PlayerBar';
import Rules from './Rules';
import StatusPanel from './StatusPanel';
import { translations } from './i18n';
import type { Locale } from './i18n';
import { useChessGame } from './useChessGame';
import { isMuted, setMuted } from './sounds';
import ThemePicker from './ThemePicker';
import { themes, useTheme } from './themes';
import { characterSets, usePieceStyle } from './pieceSets';

// The board grows to fill the screen height, leaving room for the header and player bars.
const boardColumn = 'mx-auto flex w-full max-w-[min(900px,max(20rem,calc(100vh_-_12rem)))] flex-col gap-3';

export default function App() {
  const [locale, setLocale] = useState<Locale>('zh');
  const { game, selected, targets, capture, clickSquare, undo, restart, canUndo } = useChessGame();
  const [muted, setMutedState] = useState(isMuted);
  const [theme, setTheme] = useTheme();
  const [pieceStyle, setPieceStyle] = usePieceStyle();
  const characters = pieceStyle === 'characters' ? characterSets[theme] ?? null : null;
  const currentTheme = themes.find((option) => option.id === theme) ?? themes[0];
  const copy = translations[locale];

  function toggleSound() {
    setMuted(!muted);
    setMutedState(!muted);
  }

  return (
    <main lang={locale === 'zh' ? 'zh-Hans' : 'en'} className="min-h-screen px-3 py-5 text-fg sm:px-8 sm:py-6">
      <Header
        locale={locale} copy={copy} onChange={setLocale} muted={muted} onToggleSound={toggleSound} icon={currentTheme.icon}
        themeControl={<ThemePicker theme={theme} locale={locale} copy={copy} onChange={setTheme} pieceStyle={pieceStyle} onPieceStyleChange={setPieceStyle} />}
      />
      <section className="mx-auto mt-5 grid max-w-7xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={boardColumn}>
          <PlayerBar game={game} color="b" copy={copy} characters={characters} />
          <ChessBoard game={game} selected={selected} targets={targets} onSquareClick={clickSquare} copy={copy} characters={characters} capture={capture} burst={currentTheme.burst} />
          <PlayerBar game={game} color="w" copy={copy} characters={characters} />
        </div>
        <StatusPanel game={game} copy={copy} canUndo={canUndo} onUndo={undo} onRestart={restart} />
      </section>
      <Rules copy={copy} characters={characters} />
      <footer className="mx-auto mt-10 max-w-5xl text-center text-xs text-faint">{copy.footer} <span className="text-accent">♛</span></footer>
    </main>
  );
}
