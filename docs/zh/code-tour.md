# 代码导览

[English](../en/code-tour.md) · **中文**

这份文档带你看一遍整个项目：每个文件是做什么的，它们之间怎么配合。
所有源代码都在 `src/` 文件夹里。

## 一张图看懂

```
main.tsx                    启动页面，载入所有样式
└── App.tsx                 把所有部件摆到页面上；看地址（?game=…）决定本地下还是在线下
    ├── useAppearance       外观：主题、棋子样式、静音
    ├── useOnlineRoom       地址里是哪一局在线对局（online/roomLink.ts）
    ├── Header              标题、主题按钮、静音、语言切换
    │   └── ThemePicker     弹出的主题面板 + 棋子样式开关
    ├── LocalGame           在这块屏幕上下的棋
    │   ├── useMatch            对手设置 + 棋局 + 电脑
    │   │   ├── useGameSettings     对手是谁、我执哪一方（opponents.ts）
    │   │   ├── useChessGame        走法列表、悔棋、重新开始
    │   │   └── useComputer         轮到电脑时，向后台线程要一步棋
    │   │       └── engine/ai.worker.ts → engine/search.ts → engine/evaluate.ts
    │   ├── OpponentPicker      选对手和执哪一方
    │   └── OnlineInvite        "和好友在线下"卡片
    ├── OnlineGame          和另一台设备上的好友下（src/online/）
    │   ├── useOnlineGame       走法来自服务器；你走的棋发给服务器
    │   │   └── useRoomConnection   WebSocket 连接，断了会重连
    │   └── OnlinePanel         对局码、复制/分享链接、连接状态
    └── Rules               页面底部的规则讲解

两种对局的画法一样：
GameLayout → PlayerBar ×2（名字、吃掉的子、"思考中…"、在线小圆点）
           → ChessBoard（PieceView、CaptureEffect）
           → StatusPanel（轮到谁、按钮、棋谱）
useBoardInput   选棋子、走棋
useMoveFeedback 每走一步的音效和吃子动画
```

## 文件清单

### 页面和组件（`.tsx`）

| 文件 | 做什么 |
|---|---|
| `main.tsx` | 程序入口，把 `App` 放进页面，载入所有 CSS |
| `App.tsx` | 页面的总布局；显示本地对局或在线对局 |
| `LocalGame.tsx` | 在这块屏幕上下的棋：选对手、悔棋、重新开始 |
| `GameLayout.tsx` | 两条玩家栏夹着棋盘，旁边是状态面板（两种对局共用） |
| `Header.tsx` | 顶部：标题、主题按钮、静音按钮、中文/English |
| `ThemePicker.tsx` | 主题选择弹窗；每个主题旁边的小棋盘用的是那个主题自己的颜色 |
| `ChessBoard.tsx` | 棋盘：算出每个格子的状态（选中、可走、上一步、被将军），执黑时翻转，吃子时震动 |
| `PieceView.tsx` | 画一个棋子：经典图片，或者"角色圆片 + 角落小标记" |
| `CaptureEffect.tsx` | 吃子动画：被吃的子飞走、光环、炸开的小图案、"吃掉啦！" |
| `PlayerBar.tsx` | 玩家栏：名字、"你/对手"标签、思考中、吃掉的子、子力领先 |
| `StatusPanel.tsx` | 右侧面板：状态卡、这局的按钮、棋谱、小提示 |
| `OpponentPicker.tsx` | 选对手（两人 / 🐰 / 🦊 / 🦁）和执白执黑 |
| `Rules.tsx` | 每种棋子怎么走、基本规则 |

### 逻辑（`.ts`）

| 文件 | 做什么 |
|---|---|
| `useMatch.ts` | 把对手设置、棋局和电脑组合在一起；决定棋盘要不要翻转、玩家栏显示什么 |
| `useChessGame.ts` | 在这块屏幕上下的棋：走法列表、悔棋、重新开始、⌘/Ctrl + Z |
| `useBoardInput.ts` | 点棋盘：先选棋子，再点亮起的格子 |
| `useMoveFeedback.ts` | 出现新的一步时，播放音效、开始吃子动画 |
| `useComputer.ts` | 轮到电脑时把局面发给后台线程，收到答案后走棋（至少"想" 0.7 秒） |
| `opponents.ts` | 四种对手的名字和介绍；保存"对手 + 执哪方"的设置 |
| `chessUtils.ts` | 小工具：棋子图片路径、吃掉了哪些子、哪个王被将军、吃子事件、悔棋退到哪一步 |
| `useAppearance.ts` | 把主题、棋子样式、静音三件事放在一起 |
| `useLocale.ts` | 页面语言（默认英文），会记住选择，并同步网页标题 |
| `themes.ts` | 主题列表（名字、图标、音效包、吃子图案），切换主题 |
| `pieceSets.ts` | 每个主题的角色棋子表；记住"经典 / 角色"的选择 |
| `sounds.ts` | 播放音效、静音、根据这一步棋选哪种声音 |
| `soundPacks.ts` / `kidSoundPacks.ts` | 每个主题的一整套音效配方 |
| `audioKit.ts` | 发声的基本零件：音符、噪声、嗡嗡声、敲击声、小旋律 |
| `i18n.ts` | 所有中英文文字 |

### 在线对战（`src/online/`、`shared/`、`server/`）

网页部分、共用的房间规则和游戏服务器。每个文件的说明见[在线对战](online-play.md)。

### 电脑对手（`src/engine/`）

| 文件 | 做什么 |
|---|---|
| `evaluate.ts` | 给局面打分：子力 + 每个子站的位置好不好 |
| `search.ts` | 往后想几步，挑一步棋；三个难度的区别都在这里 |
| `ai.worker.ts` | 在后台线程里运行 `search.ts`，这样电脑思考时页面不卡 |

详细讲解见 [电脑是怎么想的](how-the-computer-thinks.md)。

### 样式（`.css`）

| 文件 | 做什么 |
|---|---|
| `themes.css` | 经典、魔法学院、海底世界、卡通乐园、粉红小猪的颜色 |
| `kidThemes.css` | 恐龙、太空、糖果、冰雪、独角兽的颜色 |
| `index.css` | 页面背景和背景上的装饰图案（星星、气泡、雪花……） |
| `effects.css` | 吃子动画的具体动作 |

## 几个关键的设计

### 1. 棋局 = 一串走法

`useChessGame` 不直接保存"棋盘现在长什么样"，而是保存**走过的每一步**。
每次需要棋盘时，就从开局把这些步子重新走一遍（`replay`）。

好处是悔棋特别简单：把列表最后一项（或两项）去掉就行了。

### 2. 主题 = 一组颜色变量

组件里写的不是具体颜色，而是 `bg-sq-light`、`text-accent` 这样的名字。
这些名字在 `tailwind.config.js` 里对应到 CSS 变量（比如 `--sq-light`），
而每个主题在 `themes.css` / `kidThemes.css` 里给这些变量赋不同的值。

切换主题时，程序只做一件事：把 `<html>` 的 `data-theme` 改成新主题的名字。
主题弹窗里的小棋盘也是这个道理：它自己带了 `data-theme`，所以显示的是那个主题的颜色。

### 3. 声音是"算"出来的

没有任何音频文件。`audioKit.ts` 用浏览器自带的 Web Audio 生成音符和噪声，
`soundPacks.ts` 把它们组合成"木头落子""激光 biu""气泡咕噜"等声音。

### 4. 电脑在后台思考

`useComputer` 发现轮到电脑时，把当前局面（一串叫 FEN 的文字）发给 `ai.worker.ts`。
它在另一个线程里算好一步棋再发回来，页面在这期间照常响应。
如果在它想好之前局面变了（比如你点了悔棋），这次的答案会被丢掉。

### 5. 在线时，真正的走法列表在服务器上

你走一步时，网页马上显示，同时把这一步连同它的序号发给服务器。
服务器检查后，把新的走法列表发给两边。万一两边不一致，网页以服务器的为准。
详见[在线对战](online-play.md)。

## 测试和 lint

```bash
npm run check
```

它会跑三样东西（`make check` 跑的也是这三样）：

- **Lint**（`npm run lint`，用 [Biome](https://biomejs.dev/)）：找出常见错误，并检查下面说的文件和函数长度规定。
- **类型检查**（`npm run typecheck`）：网页、共用代码和服务器。
- **单元测试**（`npm test`，用 [Vitest](https://vitest.dev/)）：名字是 `*.test.ts` 的文件，放在被测代码旁边，
  比如 `shared/room.test.ts`（在线房间规则）和 `src/engine/search.test.ts`（电脑能找到一步杀）。

同样的检查会在四个时候自动跑：

| 什么时候 | 在哪里设置 | 没通过会怎样 |
|---|---|---|
| Claude Code 准备收工 | `.claude/settings.json`、`.claude/hooks/check.sh` | 错误交回给 Claude，再试一次 |
| 你运行 `git push` | `.githooks/pre-push` | 推送停止 |
| 新建或更新 pull request | `.github/workflows/quality.yml` | pull request 显示红色的检查结果 |
| `main` 有变化 | `.github/workflows/deploy.yml` | 网站不会更新 |

pull request 的检查还会打包网站，并查找泄露的密码和密钥。具体步骤放在
[engineering-standards](https://github.com/lizhaozhen/engineering-standards)，和其他项目共用。

克隆项目后，运行一次下面的命令，打开推送前检查：

```bash
make setup
```

## 项目约定

见 [AGENTS.md](../../AGENTS.md)：TypeScript、React 组件用 `.tsx`、每个文件 ≤ 200 行、
每个函数 ≤ 50 行、样式用 Tailwind、棋子图片放在 `public/pieces` 并保留授权。
