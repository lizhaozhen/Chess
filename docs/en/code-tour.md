# Code tour

**English** · [中文](../zh/code-tour.md)

This document walks through the whole project: what each file does and how they work together.
All source code lives in the `src/` folder.

## The big picture

```
main.tsx                    Starts the page and loads all styles
└── App.tsx                 Puts every part on the page; the address (?game=…) decides local or online
    ├── useAppearance       Look and sound: theme, piece style, mute
    ├── useOnlineRoom       Which online game the address points to (online/roomLink.ts)
    ├── Header              Title, theme button, mute, language switch
    │   └── ThemePicker     Theme popup + piece style toggle
    ├── LocalGame           A game on this screen
    │   ├── useMatch            Opponent settings + board + computer
    │   │   ├── useGameSettings     Who you play and which side you take (opponents.ts)
    │   │   ├── useChessGame        The moves, undo, new game
    │   │   └── useComputer         On the computer's turn, asks the background thread for a move
    │   │       └── engine/ai.worker.ts → engine/search.ts → engine/evaluate.ts
    │   ├── OpponentPicker      Choose the opponent and your side
    │   └── OnlineInvite        The "Play a friend online" card
    ├── OnlineGame          A game with a friend on another screen (src/online/)
    │   ├── useOnlineGame       Moves come from the server; your moves are sent to it
    │   │   └── useRoomConnection   The WebSocket, reconnecting when it drops
    │   └── OnlinePanel         Game code, copy/share link, connection status
    └── Rules               The rules guide at the bottom of the page

Both games draw the same way:
GameLayout → PlayerBar ×2 (name, captured pieces, "Thinking…", online dot)
           → ChessBoard (PieceView, CaptureEffect)
           → StatusPanel (whose turn, buttons, move list)
useBoardInput   picking a piece and moving it
useMoveFeedback the sound and capture animation for each new move
```

## Files

### Page and components (`.tsx`)

| File | What it does |
|---|---|
| `main.tsx` | Entry point: mounts `App` and loads all CSS |
| `App.tsx` | Overall page layout; shows the local game or the online game |
| `LocalGame.tsx` | A game on this screen: opponent picker, undo and new game |
| `GameLayout.tsx` | The board between two player bars, with the status panel beside it (used by both games) |
| `Header.tsx` | Top bar: title, theme button, mute button, 中文/English |
| `ThemePicker.tsx` | Theme popup; the mini board next to each theme uses that theme's own colors |
| `ChessBoard.tsx` | The board: works out each square's state (selected, legal target, last move, king in check), flips for Black, shakes on capture |
| `PieceView.tsx` | Draws one piece: the classic image, or a character disc with a small corner badge |
| `CaptureEffect.tsx` | Capture animation: captured piece flies off, ring, emoji burst, "Gotcha!" |
| `PlayerBar.tsx` | Player strip: name, "You"/opponent tag, thinking hint, captured pieces, material lead |
| `StatusPanel.tsx` | Right-hand panel: status card, the game's buttons, move list, tips |
| `OpponentPicker.tsx` | Choose an opponent (two players / 🐰 / 🦊 / 🦁) and White or Black |
| `Rules.tsx` | How each piece moves and the basic rules |

### Logic (`.ts`)

| File | What it does |
|---|---|
| `useMatch.ts` | Combines opponent settings, the game and the computer; decides whether to flip the board and what each player bar shows |
| `useChessGame.ts` | A game on this screen: the list of moves, undo, new game, ⌘/Ctrl + Z |
| `useBoardInput.ts` | Clicking on the board: pick a piece, then a lit-up square |
| `useMoveFeedback.ts` | When a new move appears, plays its sound and starts the capture animation |
| `useComputer.ts` | On the computer's turn, sends the position to the background thread and plays the answer (taking at least 0.7 s to "think") |
| `opponents.ts` | Names and descriptions of the four opponents; saves the "opponent + side" setting |
| `chessUtils.ts` | Helpers: piece image paths, captured pieces, which king is in check, capture events, how far undo goes back |
| `useAppearance.ts` | Groups theme, piece style and mute together |
| `useLocale.ts` | Page language (English by default), remembered between visits; also sets the page title |
| `themes.ts` | Theme list (name, icon, sound pack, capture emoji) and theme switching |
| `pieceSets.ts` | Character pieces for each theme; remembers "classic / characters" |
| `sounds.ts` | Plays sounds, mute, picks the right sound for a move |
| `soundPacks.ts` / `kidSoundPacks.ts` | A full sound recipe set for each theme |
| `audioKit.ts` | Basic sound building blocks: notes, noise, buzz, knock, short melodies |
| `i18n.ts` | All Chinese and English text |

### Online play (`src/online/`, `shared/`, `server/`)

The page, the shared room rules and the game server. See [Online play](online-play.md) for every file.

### Computer opponent (`src/engine/`)

| File | What it does |
|---|---|
| `evaluate.ts` | Scores a position: material + how good each piece's square is |
| `search.ts` | Looks a few moves ahead and picks a move; the three difficulty levels live here |
| `ai.worker.ts` | Runs `search.ts` in a background thread so the page doesn't freeze while the computer thinks |

For a full explanation see [How the computer thinks](how-the-computer-thinks.md).

### Styles (`.css`)

| File | What it does |
|---|---|
| `themes.css` | Colors for Classic, Wizard Academy, Under the Sea, Cartoon Land and Pink Piggy |
| `kidThemes.css` | Colors for Dino, Space, Candy, Snowland and Unicorn |
| `index.css` | Page background and its decoration pattern (stars, bubbles, snowflakes…) |
| `effects.css` | The moves of the capture animation |

## Key design ideas

### 1. A game is a list of moves

`useChessGame` doesn't store "what the board looks like now". It stores **every move played**.
Whenever the board is needed, it replays those moves from the starting position (`replay`).

The payoff is that undo is trivial: just drop the last move (or two) from the list.

### 2. A theme is a set of color variables

Components don't use concrete colors; they use names like `bg-sq-light` and `text-accent`.
`tailwind.config.js` maps those names to CSS variables (for example `--sq-light`),
and each theme in `themes.css` / `kidThemes.css` gives those variables different values.

Switching themes does just one thing: it sets `data-theme` on `<html>` to the new theme's name.
The mini boards in the theme popup work the same way: each carries its own `data-theme`,
so it shows that theme's colors.

### 3. Sounds are computed

There are no audio files. `audioKit.ts` uses the browser's built-in Web Audio to generate notes and noise,
and `soundPacks.ts` combines them into sounds like "wooden tock", "laser pew" or "bubble blub".

### 4. The computer thinks in the background

When `useComputer` sees it's the computer's turn, it sends the current position (a line of text called FEN)
to `ai.worker.ts`. That works out a move on a separate thread and sends it back, while the page stays responsive.
If the position changes before the answer arrives (for example, you press Undo), that answer is thrown away.

### 5. Online, the server has the real list of moves

When you move, the page shows the move at once and sends it to the server with its number.
The server checks it and sends the new list to both players. If the two ever disagree, the page shows the server's list.
More in [Online play](online-play.md).

## Tests and lint

```bash
npm run check
```

This runs three things (`make check` runs the same three):

- **Lint** (`npm run lint`, [Biome](https://biomejs.dev/)): catches common mistakes and enforces the size rules below.
- **Type checks** (`npm run typecheck`): the page, the shared code and the server.
- **Unit tests** (`npm test`, [Vitest](https://vitest.dev/)): files named `*.test.ts`, next to the code they test,
  such as `shared/room.test.ts` (online room rules) and `src/engine/search.test.ts` (the computer finds a mate in one).

The same checks run by themselves at four moments:

| When | Set up in | If they fail |
|---|---|---|
| Claude Code is about to finish | `.claude/settings.json`, `.claude/hooks/check.sh` | Claude gets the errors and one more try |
| You run `git push` | `.githooks/pre-push` | The push stops |
| A pull request is opened or updated | `.github/workflows/quality.yml` | The pull request shows a red check |
| `main` changes | `.github/workflows/deploy.yml` | The website is not updated |

The pull request check also builds the site and looks for leaked passwords and keys. Its steps live in
[engineering-standards](https://github.com/lizhaozhen/engineering-standards), shared with other projects.

After cloning, turn on the push check once:

```bash
make setup
```

## Project conventions

See [AGENTS.md](../../AGENTS.md): TypeScript, React components in `.tsx`, every file ≤ 200 lines,
every function ≤ 50 lines, Tailwind for styling, piece artwork kept in `public/pieces` with its license.
