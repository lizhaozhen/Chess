import { useState } from 'react';
import type { RoomView } from '../../shared/protocol';
import type { LinkStatus } from './connection';
import type { OnlineCopy } from './onlineCopy';
import { linkFor } from './roomLink';

type Props = { code: string; status: LinkStatus; view: RoomView | null; text: OnlineCopy };

// One line saying what is going on: connecting, waiting for the friend, watching…
function statusLine(status: LinkStatus, view: RoomView | null, text: OnlineCopy) {
  if (status === 'reconnecting') return text.reconnecting;
  if (!view) return text.connecting;
  if (!view.you) return text.watching;
  const friend = view.seats[view.you === 'w' ? 'b' : 'w'];
  if (!friend.taken) return text.waiting;
  return friend.online ? text.friendHere : text.friendAway;
}

// The game code, buttons to send the link, and how the connection is doing.
export default function OnlinePanel({ code, status, view, text }: Props) {
  const [copied, setCopied] = useState(false);
  const link = linkFor(code);
  const canShare = typeof navigator.share === 'function';
  const button = 'flex-1 rounded-xl bg-chip px-3 py-2 text-sm font-bold text-fg ring-1 ring-line transition hover:bg-chip-strong';

  async function copyLink() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-2xl bg-well p-3 ring-1 ring-line">
      <div className="flex items-center justify-between">
        <p className="text-xs font-extrabold uppercase tracking-widest text-muted">{text.gameCode}</p>
        <p className="font-mono text-lg font-black tracking-[0.2em] text-accent">{code}</p>
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={copyLink} className={button}>{copied ? `✅ ${text.copied}` : `🔗 ${text.copyLink}`}</button>
        {canShare && <button type="button" onClick={() => navigator.share({ title: text.shareText, url: link }).catch(() => undefined)} className={button}>📤 {text.share}</button>}
      </div>
      <p role="status" className="mt-2 text-xs font-semibold text-muted">{statusLine(status, view, text)}</p>
    </div>
  );
}
