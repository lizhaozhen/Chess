import Header from './Header';
import LocalGame from './LocalGame';
import Rules from './Rules';
import ThemePicker from './ThemePicker';
import { translations } from './i18n';
import OnlineGame from './online/OnlineGame';
import OnlineInvite from './online/OnlineInvite';
import { onlineCopy } from './online/onlineCopy';
import { serverUrl, useOnlineRoom } from './online/roomLink';
import { useAppearance } from './useAppearance';
import { useLocale } from './useLocale';

const server = serverUrl();

export default function App() {
  const [locale, setLocale] = useLocale();
  const copy = translations[locale];
  const text = onlineCopy[locale];
  const look = useAppearance();
  const { room, create, leave } = useOnlineRoom();
  const online = room && server ? room : null;
  const pieces = { copy, characters: look.characters, burst: look.currentTheme.burst };

  return (
    <main lang={locale === 'zh' ? 'zh-Hans' : 'en'} className="min-h-screen px-3 py-5 text-fg sm:px-8 sm:py-6">
      <Header
        locale={locale} copy={copy} onChange={setLocale} muted={look.muted} onToggleSound={look.toggleSound} icon={look.currentTheme.icon}
        mode={online ? text.mode : copy.localGame}
        themeControl={<ThemePicker theme={look.theme} locale={locale} copy={copy} onChange={look.setTheme} pieceStyle={look.pieceStyle} onPieceStyleChange={look.setPieceStyle} />}
      />
      {online && server ? (
        <OnlineGame key={online.code} server={server} code={online.code} prefer={online.prefer} onLeave={leave} text={text} {...pieces} />
      ) : (
        <LocalGame locale={locale} {...pieces} invite={<OnlineInvite copy={copy} text={text} available={server !== null} onCreate={create} />} />
      )}
      <Rules copy={copy} characters={look.characters} />
      <footer className="mx-auto mt-10 max-w-5xl text-center text-xs text-faint">{copy.footer} <span className="text-accent">♛</span></footer>
    </main>
  );
}
