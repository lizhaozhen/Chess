# Let's Play Chess · 一起下棋

**English** · [中文](README.zh-CN.md)

**▶ Play online: https://lizhaozhen.github.io/Chess/**

A chess web game for kids and parents to play and learn together.
Play each other, or take on one of three computer opponents. There are 10 themes,
character pieces, sounds and capture animations.

## Features

| Feature | What it does |
|---|---|
| Two ways to play | Two players taking turns, or against the computer: 🐰 Bunny (easy to beat), 🦊 Fox (makes mistakes), 🦁 Lion (thinks hard) |
| Play a friend online | Make a game link and send it to a friend on another device; moves show up on both screens right away. See [Online play](docs/en/online-play.md) |
| Play White or Black | Against the computer you choose your side; as Black the board flips so your pieces are at the bottom |
| Undo | Press **Undo** or ⌘/Ctrl + Z; against the computer it also takes back the computer's reply |
| 10 themes | Classic Wood, Wizard Academy, Cartoon Land, Pink Piggy, Under the Sea, Dino World, Space Adventure, Candy Kingdom, Snowland, Rainbow Unicorn |
| Character pieces | Each theme has its own cast (dinosaurs, astronauts…); a small corner badge shows which real piece it is. You can switch back to classic pieces |
| Sounds | Every theme has a full sound set (select, move, capture, castle, check, checkmate, undo), all synthesized in code. Can be muted |
| Capture animation | The captured piece spins away, themed emoji burst out, a "Gotcha!" bubble pops up and the board shakes a little |
| Rules guide | How each piece moves and the basic rules, at the bottom of the page |
| English and Chinese | English by default; switch with one click, top right |

Your choices (language, theme, piece style, opponent, side, mute) are saved in the browser and are still there next time.

## Running it

Just want to play? Open the online link above. The steps below are for running it on your own computer.

Install [Node.js](https://nodejs.org/) first (version 20 or newer recommended).

```bash
npm install
```

```bash
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173).

For online games, also run the game server in a second terminal (see [Online play](docs/en/online-play.md)):

```bash
npm run server
```

To check the code (lint, type checks, unit tests), which also runs on GitHub for every pull request:

```bash
npm run check
```

To build a static site you can publish (output goes to `dist/`):

```bash
npm run build
```

## How to play

1. At the top of the right-hand panel, pick an **Opponent**: two players, or Bunny / Fox / Lion.
2. Against the computer, choose whether **I play** White or Black (switching sides starts a new game).
3. Click one of your pieces: dots appear on the squares it can move to. Click one of those squares to move.
4. Made a mistake? Press **Undo**.
5. The theme button at the top right changes the theme; at the bottom of that popup you can switch between classic and character pieces.

Tip: a pawn that reaches the far rank currently always becomes a queen.

## Documentation

- [Code tour](docs/en/code-tour.md): what each file does and how data flows
- [Making changes](docs/en/how-to.md): add a theme, change a sound, swap characters, tune the computer
- [How the computer thinks](docs/en/how-the-computer-thinks.md): the chess engine in plain words, to read with your kids
- [Online play](docs/en/online-play.md): how online games work, and how to put the game server online

## Built with

React 18 · TypeScript · Tailwind CSS 3 · Vite 6 · [chess.js](https://github.com/jhlywa/chess.js) (move rules) · Cloudflare Workers + Durable Objects (online games) · Vitest · Biome

Project conventions are in [AGENTS.md](AGENTS.md): every source file at most 200 lines,
every function at most 50 lines, small readable components so a parent and child can learn together.

## Assets and licenses

- Chess piece images: Sahne Chess & Checkers Pieces by BarioIsCoding, MIT License,
  stored in `public/pieces` (license file: [public/pieces/LICENSE](public/pieces/LICENSE)).
  Source: https://github.com/BarioIsCoding/Sahne-Chess-Checkers-Pieces
- Character pieces and background decorations use your device's built-in emoji.
- All sounds are synthesized in code; there are no audio files.
- All themes use original color schemes and no characters, names or logos from films or cartoons.
