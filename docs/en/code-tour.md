# Code tour

**English** · [中文](../zh/code-tour.md)

This document walks through the whole project: what each file does and how they work together.
All source code lives in the `src/` folder.

## The big picture

```
main.tsx                    Starts the page and loads all styles
└── App.tsx                 Puts every part on the page
    ├── useAppearance       Look and sound: theme, piece style, mute
    ├── useMatch            The game: opponent settings + board + computer
    │   ├── useGameSettings     Who you play and which side you take (opponents.ts)
    │   ├── useChessGame        The game itself: moves, undo, captures
    │   └── useComputer         On the computer's turn, asks the background thread for a move
    │       └── engine/ai.worker.ts → engine/search.ts → engine/evaluate.ts
    │
    ├── Header              Title, theme button, mute, language switch
    │   └── ThemePicker     Theme popup + piece style toggle
    ├── PlayerBar ×2        Strips above and below the board: name, captured pieces, "Thinking…"
    ├── ChessBoard          The board and its 64 squares
    │   ├── PieceView       Draws one piece (classic image or character disc)
    │   └── CaptureEffect   The capture animation
    ├── StatusPanel         Right-hand panel: whose turn, undo, new game, move list
    │   └── OpponentPicker  Choose the opponent and your side
    └── Rules               The rules guide at the bottom of the page
```

## Files

### Page and components (`.tsx`)

| File | What it does |
|---|---|
| `main.tsx` | Entry point: mounts `App` and loads all CSS |
| `App.tsx` | Overall page layout; hands each hook's results to the components |
| `Header.tsx` | Top bar: title, theme button, mute button, 中文/English |
| `ThemePicker.tsx` | Theme popup; the mini board next to each theme uses that theme's own colors |
| `ChessBoard.tsx` | The board: works out each square's state (selected, legal target, last move, king in check), flips for Black, shakes on capture |
| `PieceView.tsx` | Draws one piece: the classic image, or a character disc with a small corner badge |
| `CaptureEffect.tsx` | Capture animation: captured piece flies off, ring, emoji burst, "Gotcha!" |
| `PlayerBar.tsx` | Player strip: name, "You"/opponent tag, thinking hint, captured pieces, material lead |
| `StatusPanel.tsx` | Right-hand panel: status card, undo, new game, move list, tips |
| `OpponentPicker.tsx` | Choose an opponent (two players / 🐰 / 🦊 / 🦁) and White or Black |
| `Rules.tsx` | How each piece moves and the basic rules |

### Logic (`.ts`)

| File | What it does |
|---|---|
| `useMatch.ts` | Combines opponent settings, the game and the computer; decides whether to flip the board and what each player bar shows |
| `useChessGame.ts` | The heart of the game: moves, undo, new game, capture events, ⌘/Ctrl + Z |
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

## Project conventions

See [AGENTS.md](../../AGENTS.md): TypeScript, React components in `.tsx`, every file ≤ 200 lines,
every function ≤ 50 lines, Tailwind for styling, piece artwork kept in `public/pieces` with its license.
