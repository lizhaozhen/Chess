# Making changes

[中文](../zh/how-to.md) · **English**

The most common changes, step by step. Save your edits and the page opened by `npm run dev` refreshes by itself.

Before you start, you can make a branch so it's safe to experiment:

```bash
git switch -c my-change
```

---

## Add a new theme

We'll use a "🚜 Farm" theme as the example. There are 4 places to change.

### Step 1: Name it (`src/themes.ts`)

Add the new name to `ThemeId`:

```ts
export type ThemeId = 'classic' | 'wizard' | /* … */ | 'unicorn' | 'farm';
```

Add a line at the end of the `themes` list:

```ts
{ id: 'farm', sound: 'farm', burst: ['🌾', '🥕', '✨'], icon: '🚜', name: { zh: '开心农场', en: 'Happy Farm' } },
```

- `sound`: which sound set to use (you'll make it in step 3; you can start with an existing one such as `'cartoon'`)
- `burst`: the emoji that burst out on a capture
- `icon`: shown at the top left and on the theme button

### Step 2: Pick colors (`src/kidThemes.css`)

Copy an existing light theme (for example the `[data-theme='dino']` block), rename it to `farm`, and change the colors.
Also add `farm` to the "shared by light themes" selector group near the top of the file:

```css
[data-theme='dino'],
[data-theme='candy'],
[data-theme='snow'],
[data-theme='unicorn'],
[data-theme='farm'] {
```

Write colors as three numbers `R G B` (no commas, no `rgb()`), because the app adds transparency to them automatically.
The ones you'll change most:

| Variable | Where it's used |
|---|---|
| `--sq-light` / `--sq-dark` | Light and dark board squares |
| `--accent` | Buttons, highlights, the currently selected thing |
| `--fg` / `--muted` | Main text / secondary text |
| `--frame-1` / `--frame-2` / `--frame-3` | Gradient around the board |
| `--hint` | Dots on the squares a piece can move to |
| `--page-bg` | The whole page background |
| `--decor` / `--decor-opacity` | The twinkling pattern on the background |

Tip: the move dots must be easy to see on both light and dark squares. Click a piece to check after you change colors.

### Step 3: Make sounds (`src/kidSoundPacks.ts` and `src/soundPacks.ts`)

In `kidSoundPacks.ts`, write a `farm` pack like the others. It needs all 7 sounds:

```ts
const farm: Pack = {
  select: (t) => tone(t, 1200, 0.08, 0.06),
  move: (t) => knock(t, 200, 0.5),
  capture: (t) => { knock(t, 160, 0.6); buzz(t + 0.05, 140, 100, 0.2, 0.25, 700); },
  castle: (t) => { knock(t, 200, 0.5); knock(t + 0.15, 220, 0.5); },
  check: (t) => melody(t, [880, 660], 0.12, 0.2, 0.08),
  win: (t) => melody(t, [523, 659, 784, 1047], 0.12, 0.5, 0.1),
  undo: (t) => tone(t, 900, 0.25, 0.08, 'sine', 400),
};

export const kidPacks = { dino, space, candy, snow, unicorn, farm };
```

Then add `'farm'` to `PackId` in `soundPacks.ts`.

The sound building blocks are all in `audioKit.ts`. The most useful ones:

| Block | Sounds like |
|---|---|
| `tone(start, pitch, length, volume, wave, slideTo)` | One note; with the last argument it slides, like "boing" |
| `knock(start, pitch, volume)` | A wooden "tock" |
| `noise(start, length, volume, filterType, frequency)` | Rustling, splashes, crunchy snow |
| `buzz(start, pitch, slideTo, length, volume, muffle)` | A low buzz or a roar |
| `melody(start, [pitches…], gap, noteLength, volume)` | A short tune |

Pitch guide: 523 is middle-octave C (do), 587 D, 659 E, 698 F, 784 G, 880 A, 988 B, 1047 high C.

### Step 4: Character pieces (`src/pieceSets.ts`, optional)

```ts
farm: cast(['🐄', '🐔', '🏠', '🐑', '🐴', '🐣'], ['🐺', '🦊', '🏚️', '🐀', '🐗', '🐛']),
```

The order is: king, queen, rook, bishop, knight, pawn. The first list is White, the second is Black.
If you leave this out, the theme simply uses classic pieces.

### Check your work

```bash
npx tsc --noEmit
```

No output means no mistakes. Then open the page and pick "Happy Farm" in the theme popup.

---

## Change just one sound

All sound recipes are in `src/soundPacks.ts` (Classic, Wizard, Cartoon, Piggy, Ocean) and
`src/kidSoundPacks.ts` (Dino, Space, Candy, Snowland, Unicorn).
Find the theme and the sound name (`select`, `move`, `capture`, `castle`,
`check`, `win` for checkmate, `undo`) and change the numbers.

## Swap a character

Open `src/pieceSets.ts`, find the theme's line, and replace the emoji. Keep the order: king, queen, rook, bishop, knight, pawn.

## Tune the computer's difficulty

All in `src/engine/search.ts`:

| What you want | Where |
|---|---|
| Bunny grabs pieces more often | The `0.5` in `bunnyMove`: make it bigger |
| Fox makes fewer mistakes | `best - 120` in `foxMove`: a smaller number means fewer mistakes |
| Lion thinks for longer | `+ 1500` (milliseconds) in `lionMove` |
| Lion looks further ahead | `depth <= 4` in `lionMove` |

The minimum time the computer "thinks" for each move is `minimumThinkMs` in `src/useComputer.ts`.

## Change the text

All Chinese and English text is in `src/i18n.ts`: Chinese under `zh`, English under `en`. Change both.
To add a new sentence, first add a name to the `Copy` type at the top, then write it in both `zh` and `en`.

## Tune the capture animation

Speed and size are in `src/effects.css`:

- `0.75s`, `0.9s` and `1.1s` are the lengths of each part
- `capture-victim` is the piece flying away, `capture-particle` is the emoji burst, `capture-cheer` is "Gotcha!"

How many emoji burst out and how far they fly is set by `particleCount` and `distance` in `src/CaptureEffect.tsx`.

---

## When you're done

```bash
npm run build
```

If it builds, commit:

```bash
git add -A
```

```bash
git commit -m "Add Happy Farm theme"
```

Remember the project rules: no file over 200 lines, no function over 50 lines.
If a file is getting full, make a new file and move part of it there.
