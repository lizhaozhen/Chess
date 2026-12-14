export type Locale = 'zh' | 'en';

export type Copy = {
  title: string;
  localGame: string;
  instruction: string;
  white: string;
  black: string;
  nowPlaying: string;
  moveList: string;
  moveCount: string;
  emptyMoves: string;
  restart: string;
  undo: string;
  undoHint: string;
  gameOver: string;
  soundOn: string;
  soundOff: string;
  theme: string;
  pieceStyle: string;
  captureCheer: string;
  opponent: string;
  playAs: string;
  you: string;
  thinking: string;
  youWin: string;
  youLose: string;
  classicPieces: string;
  characterPieces: string;
  tip: string;
  footer: string;
  checkmate: string;
  draw: string;
  check: string;
  turn: string;
  rulesHeading: string;
  rulesIntro: string;
  basicsHeading: string;
  basics: string[];
  pieces: { name: string; move: string }[];
  pieceNames: Record<string, string>;
  boardLabel: string;
};

export const translations: Record<Locale, Copy> = {
  zh: {
    title: '一起下棋', localGame: '本地双人',
    instruction: '点击棋子，再点一个亮起的格子，就能走棋。',
    white: '白方', black: '黑方', nowPlaying: '现在轮到', moveList: '棋谱', moveCount: '步',
    emptyMoves: '等你们下第一步 ✨', restart: '重新摆棋',
    undo: '悔棋', undoHint: '走错了？点“悔棋”或按 ⌘/Ctrl + Z 退回一步。', gameOver: '对局结束', soundOn: '关闭音效', soundOff: '打开音效', theme: '主题', pieceStyle: '棋子', captureCheer: '吃掉啦！', opponent: '对手', playAs: '我执', you: '你', thinking: '思考中…', youWin: '你赢啦！🎉', youLose: '这局输了，再来一局吧！', classicPieces: '经典棋子', characterPieces: '角色棋子',
    tip: '小提示：兵走到底线时会自动变成后。', footer: '一格一格地走，一起学会下棋。',
    checkmate: '{side}被将死', draw: '平局', check: '{side}被将军', turn: '{side}走棋',
    rulesHeading: '国际象棋怎么玩？',
    rulesIntro: '棋盘有 64 个格子，双方各有 16 枚棋子。白方先走，轮流移动棋子。',
    basicsHeading: '基本规则',
    basics: [
      '每回合移动一枚棋子；除马以外，棋子不能越过其他棋子。',
      '吃子时，移动到对方棋子所在的格子并将它移出棋盘。',
      '被攻击的王叫“将军”；必须马上躲开、挡住攻击或吃掉攻击者。',
      '将军无法解除时就是“将死”，对方获胜；无合法走法且没被将军则为和棋。',
      '兵走到对方底线时，必须升变为后、车、象或马；本页面暂时自动升变为后。',
      '王车易位是王和车的一种特殊走法；双方相关棋子都没移动过、路径空着且王不经过被攻击的格子时才可使用。',
    ],
    pieces: [
      { name: '王', move: '向任意方向移动一格。' },
      { name: '后', move: '沿横线、竖线或斜线走任意格数。' },
      { name: '车', move: '沿横线或竖线走任意格数。' },
      { name: '象', move: '沿斜线走任意格数。' },
      { name: '马', move: '走“日”字，可跳过其他棋子。' },
      { name: '兵', move: '向前走一格；第一次可走两格，斜向前吃子。' },
    ],
    pieceNames: { k: '王', q: '后', r: '车', b: '象', n: '马', p: '兵' },
    boardLabel: '国际象棋棋盘',
  },
  en: {
    title: 'Let’s Play Chess', localGame: 'Local two-player',
    instruction: 'Select a piece, then choose a highlighted square to move.',
    white: 'White', black: 'Black', nowPlaying: 'To move', moveList: 'Moves', moveCount: 'moves',
    emptyMoves: 'Your first move goes here ✨', restart: 'New game',
    undo: 'Undo', undoHint: 'Made a mistake? Press Undo or ⌘/Ctrl + Z to take back a move.', gameOver: 'Game over', soundOn: 'Mute sounds', soundOff: 'Turn sounds on', theme: 'Theme', pieceStyle: 'Pieces', captureCheer: 'Gotcha!', opponent: 'Opponent', playAs: 'I play', you: 'You', thinking: 'Thinking…', youWin: 'You won! 🎉', youLose: 'You lost this one. Try again!', classicPieces: 'Classic', characterPieces: 'Characters',
    tip: 'Tip: A pawn reaching the far rank promotes to a queen automatically.',
    footer: 'One square at a time, learning chess together.',
    checkmate: '{side} is checkmated', draw: 'Draw', check: '{side} is in check', turn: '{side} to move',
    rulesHeading: 'How to play chess',
    rulesIntro: 'The board has 64 squares. Each player starts with 16 pieces. White moves first, then players take turns.',
    basicsHeading: 'Basic rules',
    basics: [
      'Move one piece each turn. Pieces cannot jump over other pieces, except the knight.',
      'To capture, move onto a square occupied by an opponent’s piece and remove it from the board.',
      'A king under attack is in check. The player must escape, block the attack, or capture the attacker.',
      'If check cannot be escaped, it is checkmate and that player loses. No legal move while not in check is a draw.',
      'A pawn reaching the far rank must promote to a queen, rook, bishop, or knight. This page promotes to a queen automatically.',
      'Castling is a special king-and-rook move. It is allowed only if neither piece has moved, the path is clear, and the king does not cross an attacked square.',
    ],
    pieces: [
      { name: 'King', move: 'Move one square in any direction.' },
      { name: 'Queen', move: 'Move any number of squares in a row, file, or diagonal.' },
      { name: 'Rook', move: 'Move any number of squares along a row or file.' },
      { name: 'Bishop', move: 'Move any number of squares diagonally.' },
      { name: 'Knight', move: 'Move in an L shape; it can jump over pieces.' },
      { name: 'Pawn', move: 'Move forward one square, or two on its first move; capture diagonally forward.' },
    ],
    pieceNames: { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' },
    boardLabel: 'Chess board',
  },
};
