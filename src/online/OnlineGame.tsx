import type { Color } from 'chess.js';
import GameLayout from '../GameLayout';
import type { Side } from '../GameLayout';
import { actionButton } from '../StatusPanel';
import type { Copy } from '../i18n';
import type { CharacterSet } from '../pieceSets';
import OnlinePanel from './OnlinePanel';
import type { OnlineCopy } from './onlineCopy';
import { useOnlineGame } from './useOnlineGame';

type Props = {
  server: string; code: string; prefer: Color | null; onLeave: () => void;
  copy: Copy; text: OnlineCopy; characters: CharacterSet | null; burst: string[];
};

// A game against a friend on another screen, joined through a shared link.
export default function OnlineGame({ server, code, prefer, onLeave, copy, text, characters, burst }: Props) {
  const online = useOnlineGame(server, code, prefer);
  const { view, you, game } = online;
  const resigned = view?.resigned ?? null;
  const over = game.isGameOver() || resigned !== null;
  const sideName = (color: Color) => (color === 'w' ? copy.white : copy.black);
  const ending = !resigned ? null : !you ? text.sideResigned.replace('{side}', sideName(resigned)) : resigned === you ? text.youResigned : text.friendResigned;

  // "You" and "Friend" on the player bars, with a dot showing who is connected.
  function side(color: Color): Side {
    const seat = view?.seats[color];
    const presence = !seat?.taken ? null : seat.online ? 'online' : 'offline';
    return { color, tag: !you ? null : color === you ? copy.you : text.friend, thinking: false, presence };
  }

  function resign() {
    if (window.confirm(text.resignConfirm)) online.resign();
  }

  const actions = (
    <>
      <button type="button" onClick={resign} disabled={!you || !online.bothHere || over} className={`${actionButton} bg-chip-strong text-fg ring-1 ring-line hover:bg-chip-strong`}>🏳️ {text.resign}</button>
      <button type="button" onClick={onLeave} className={`${actionButton} bg-chip-strong text-fg ring-1 ring-line hover:bg-chip-strong`}>🚪 {text.leave}</button>
    </>
  );

  const flipped = you === 'b';
  return (
    <GameLayout
      game={game} copy={copy} characters={characters} burst={burst}
      board={{ ...online, flipped }} top={side(flipped ? 'w' : 'b')} bottom={side(flipped ? 'b' : 'w')}
      you={you} ending={ending} actions={actions}
      setup={<OnlinePanel code={code} status={online.status} view={view} text={text} />}
      hints={[`♟ ${copy.instruction}`, ...text.hints.map((hint) => `🌐 ${hint}`), `♛ ${copy.tip}`]}
    />
  );
}
