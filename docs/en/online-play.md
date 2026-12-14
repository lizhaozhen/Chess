# Online play

**English** · [中文](../zh/online-play.md)

Two people on different devices play one game through a shared link.
This page explains how it works, how to try it on your computer, and how to put the server online.

## How it works

```
Mom's browser ──┐                                   ┌── Kid's browser
                │  WebSocket        WebSocket       │
                └──────────►  game server  ◄────────┘
                       (Cloudflare Worker + one
                        "ChessRoom" per game code)
```

- **The game code is in the link**: `…/Chess/?game=K7P2QXAB`. Codes are 8 characters with no look-alikes (no 0/O, 1/I/L).
- **The server keeps the list of moves.** Each move carries its number (`ply`). The server checks that it's your turn, that the number matches, and that the move is legal (with chess.js, the same library the page uses). Then it sends the new state to everyone in the room.
- **No accounts.** Each browser makes a random player id once and keeps it. That id is how you get your seat back after a refresh.
- **Seats:** the first person takes the side they chose, the next person gets the other side, anyone after that can only watch.
- **Clean-up:** a game nobody touches for 24 hours is deleted.
- **Kid safety:** there is no chat, and the server stores no personal information.
- **Only our site can connect:** the server only accepts pages from the addresses in `ALLOWED_ORIGINS` (`server/wrangler.toml`).

### Where the code is

| Folder / file | What it does |
|---|---|
| `shared/protocol.ts` | The messages between page and server, and the checks on incoming messages |
| `shared/room.ts` | Room rules: who sits where, which moves are accepted, resigning. Plain functions, fully unit-tested |
| `shared/replay.ts` | Rebuild a game from its list of moves (used by the page and the server) |
| `shared/origins.ts` | Which web pages may connect |
| `server/index.ts` | The server's front door: sends `/room/<code>` to the right room |
| `server/room.ts` | One game room (a Cloudflare Durable Object): keeps the moves, tells everyone about changes |
| `src/online/roomLink.ts` | Game codes, links, the player id, and which game the address bar points to |
| `src/online/connection.ts` | Keeps the WebSocket open and reconnects (after 1, 2, 4… up to 10 seconds) |
| `src/online/useOnlineGame.ts` | The online game for the board: shows your move at once, and the server's copy wins if they differ |
| `src/online/OnlineInvite.tsx` / `OnlinePanel.tsx` / `OnlineGame.tsx` | The "Play a friend online" card, the code and link buttons, and the online game screen |

## Try it on your computer

Run the page and the server in two terminals:

```bash
npm run dev
```

```bash
npm run server
```

Open the page, choose a side under **Play a friend online**, and open the link in a **private (incognito) window** or on another device.

> Two tabs in the same normal browser window share one player id, so the second tab gets the same seat as the first.
> That's on purpose: it's how a page gets its seat back after being closed.

## Put the server online

You need a free [Cloudflare](https://www.cloudflare.com/) account.

1. Sign in from the terminal (it opens a browser window):

   ```bash
   npx wrangler login
   ```

2. Deploy the server:

   ```bash
   npm run server:deploy
   ```

   It prints an address like `https://family-chess-rooms.<your-name>.workers.dev`.

3. Tell the website where the server is: on GitHub, open the repository's **Settings → Secrets and variables → Actions → Variables**,
   and add a variable named `ONLINE_SERVER_URL` with that address.

4. Publish the site again: push any change, or run the **Deploy to GitHub Pages** workflow from the **Actions** tab.

If you host the page somewhere other than `https://lizhaozhen.github.io`, add that address to `ALLOWED_ORIGINS` in `server/wrangler.toml` and deploy the server again.

> In mainland China, `workers.dev` addresses can be slow or blocked. A custom domain on Cloudflare may help; test it from there first.

## Not in this first version

Undo by agreement, rematch with sides swapped, a QR code and emoji reactions are planned for the next version.
