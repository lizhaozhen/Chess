# How the computer thinks

**English** · [中文](../zh/how-the-computer-thinks.md)

This explains, in plain words, how the computer opponent plays chess. It's written for parents and kids to read together.
The code is in the `src/engine/` folder, under 200 lines in total.

## Step one: give the position a score

The computer can't "see" the board. It can only do arithmetic. So the first job is to turn a position into a number.
That happens in `evaluate.ts`.

### How much each piece is worth

| Piece | Points |
|---|---|
| Pawn | 100 |
| Knight | 320 |
| Bishop | 330 |
| Rook | 500 |
| Queen | 900 |
| King | 20000 (lose it and you lose the game, so it's huge) |

Add up the points of all White's pieces and subtract all of Black's.
A positive result means White is better; a negative one means Black is better.

> 💡 Think about it together: why is a queen worth more than a rook? A queen's moves = a rook's moves + a bishop's moves.

### Where a piece stands matters too

A knight in the middle of the board can jump to 8 squares; in a corner it can only reach 2.
So each kind of piece has an 8×8 "square bonus table":

- Knights and bishops: the closer to the center, the better
- Pawns: the further forward, the better, with a big bonus near the last rank (they're about to promote)
- King: early in the game it's safest tucked in a corner behind its pawns

> 💡 Think about it together: why do people say "develop your knights toward the center"? Look at the knight's table.

## Step two: think a few moves ahead

Just looking at the score right now isn't enough. "Take a pawn with my queen" gains 100 points immediately,
but if the opponent can then capture the queen, you've lost 900.

So the computer **thinks ahead**:

1. List every move I can make
2. For each one, pretend to play it
3. Then work out how the opponent will answer. The computer assumes the opponent is clever too and plays its best reply
4. Then how I'd answer that…
5. After a certain number of moves, stop and score the position
6. Pick the move that's best for me *even if the opponent plays perfectly*

This method is called **Minimax**: I try to make the score as big as possible, and my opponent tries to make it as small as possible.

```
        I play A                   I play B
     ┌────┴────┐               ┌────┴────┐
  They play X  They play Y   They play X  They play Y
   +50         -300           +20         +10

They'll pick what's worst for me: A → -300, B → +10
So I pick B
```

### Clever shortcuts: alpha-beta pruning

The number of possibilities explodes: about 30 moves for the first step, 900 after two,
27,000 after three, and roughly 800,000 after four!

**Alpha-beta pruning** is a clever way to skip work.
Once I've found a decent move, while looking at another one, as soon as I see the opponent has a reply that makes it worse,
I can stop looking at the rest of that move. I'm never going to pick it anyway.

Combined with "look at the most promising moves first" (such as a small piece capturing a big one), this skips most of the calculation.

### Don't stop in the middle of a trade

If the computer stopped right after "my knight captures their queen", it would think it had won a lot,
without seeing that the opponent takes the knight back on the next move.

So after reaching its planned depth, the computer **keeps going, looking only at captures**, until there's nothing left to take.
This is called "quiescence search" (`quiesce`).

## How the three opponents differ

All in `search.ts`:

| Opponent | How it thinks | Result |
|---|---|---|
| 🐰 Bunny | Doesn't think at all. Half the time it grabs any piece it can capture; otherwise it moves at random | Often gives pieces away; easy to beat |
| 🦊 Fox | Looks 2 moves ahead, for at most 1.2 seconds, then picks at random among moves within 120 points of the best one | No big blunders, but plays some weak moves |
| 🦁 Lion | Looks 1 move ahead, then 2, 3, 4, going as deep as it can in 1.5 seconds, and always picks the best move | Rarely loses pieces, and punishes your mistakes |

Lion's "shallow first, then deeper, stop when time's up" approach is called **iterative deepening**.
The benefit: whenever time runs out, it always has an answer it has already finished working out.

## Why the page doesn't freeze

Lion looks at tens of thousands of positions for each move. If it did that on the page's own thread,
no button would respond for those 1.5 seconds.

So the computer thinks in a **background thread** (a Web Worker, `ai.worker.ts`):
the page sends it the position, and it sends the answer back when it's done. Animations and buttons keep working meanwhile.

## What it can't do yet

This is a "little" engine, far from a real chess program:

- It only looks about 4 moves ahead; strong programs look 20 or more
- It doesn't know that repeating a position three times is a draw, so when winning it may shuffle back and forth
- A promoting pawn always becomes a queen
- It has no opening book and no endgame knowledge

> 💡 Up for a challenge? Change the bonus tables in `evaluate.ts`, for example so the computer likes rooks on the seventh rank,
> then play a game and see if its style changes.
