import type { ReactNode } from 'react';
import GameLayout from './GameLayout';
import OpponentPicker from './OpponentPicker';
import { actionButton } from './StatusPanel';
import type { Copy, Locale } from './i18n';
import type { CharacterSet } from './pieceSets';
import { useMatch } from './useMatch';

type Props = { locale: Locale; copy: Copy; characters: CharacterSet | null; burst: string[]; invite: ReactNode };

// A game on this screen: two people taking turns, or you against the computer.
export default function LocalGame({ locale, copy, characters, burst, invite }: Props) {
  const match = useMatch(locale, copy);
  const { settings } = match;

  const setup = (
    <>
      <OpponentPicker
        settings={settings} locale={locale} copy={copy}
        onOpponentChange={(opponent) => match.changeSettings({ ...settings, opponent })}
        onSideChange={(humanColor) => match.changeSettings({ ...settings, humanColor })}
      />
      {invite}
    </>
  );

  const actions = (
    <>
      <button type="button" onClick={match.undo} disabled={!match.canUndo} className={`${actionButton} bg-gradient-to-b from-accent-light to-accent-dark text-ink shadow-lg shadow-accent-dark/20 enabled:hover:brightness-110`}>↶ {copy.undo}</button>
      <button type="button" onClick={match.restart} className={`${actionButton} bg-chip-strong text-fg ring-1 ring-line hover:bg-chip-strong`}>↻ {copy.restart}</button>
    </>
  );

  return (
    <GameLayout
      game={match.game} copy={copy} characters={characters} burst={burst}
      board={{ ...match, flipped: match.flipped }} top={match.top} bottom={match.bottom}
      you={match.you} ending={null} setup={setup} actions={actions}
      hints={[`♟ ${copy.instruction}`, `↶ ${copy.undoHint}`, `♛ ${copy.tip}`]}
    />
  );
}
