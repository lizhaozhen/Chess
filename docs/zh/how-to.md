# 动手改一改

**中文** · [English](../en/how-to.md)

几种最常见的改动，一步一步来。改完保存，`npm run dev` 打开的页面会自动刷新。

改之前可以先建一个分支，改坏了也不怕：

```bash
git switch -c my-change
```

---

## 加一个新主题

下面以"🚜 农场"主题为例，一共改 4 个地方。

### 第 1 步：起名字（`src/themes.ts`）

在 `ThemeId` 里加上新名字：

```ts
export type ThemeId = 'classic' | 'wizard' | /* …… */ | 'unicorn' | 'farm';
```

在 `themes` 列表最后加一行：

```ts
{ id: 'farm', sound: 'farm', burst: ['🌾', '🥕', '✨'], icon: '🚜', name: { zh: '开心农场', en: 'Happy Farm' } },
```

- `sound`：用哪一套音效（第 3 步会建；也可以先填一个已有的，比如 `'cartoon'`）
- `burst`：吃子时炸开的小图案
- `icon`：显示在左上角和主题按钮上

### 第 2 步：配颜色（`src/kidThemes.css`）

复制一个现成的浅色主题（比如 `[data-theme='dino']` 那一段），把名字改成 `farm`，再改颜色。
同时把 `farm` 加进文件开头"浅色主题共用"的那组选择器里：

```css
[data-theme='dino'],
[data-theme='candy'],
[data-theme='snow'],
[data-theme='unicorn'],
[data-theme='farm'] {
```

颜色写成三个数字 `R G B`（不要加逗号和 `rgb()`），因为程序要在后面自动加透明度。
最常改的几个：

| 变量 | 用在哪里 |
|---|---|
| `--sq-light` / `--sq-dark` | 棋盘的浅色格和深色格 |
| `--accent` | 按钮、高亮、当前选中的东西 |
| `--fg` / `--muted` | 主要文字 / 次要文字 |
| `--frame-1` / `--frame-2` / `--frame-3` | 棋盘外框的渐变 |
| `--hint` | 可以走的格子上的小圆点 |
| `--page-bg` | 整个页面的背景 |
| `--decor` / `--decor-opacity` | 背景上一闪一闪的小图案 |

小提示：浅色格上的小圆点、深色格上的小圆点都要看得清，改完记得点一个棋子检查一下。

### 第 3 步：配音效（`src/kidSoundPacks.ts` 和 `src/soundPacks.ts`）

在 `kidSoundPacks.ts` 里照着别的音效包写一个 `farm`，7 种声音都要有：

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

然后在 `soundPacks.ts` 的 `PackId` 里加上 `'farm'`。

发声零件都在 `audioKit.ts` 里，最常用的是：

| 零件 | 听起来像 |
|---|---|
| `tone(开始, 音高, 长度, 音量, 波形, 滑到的音高)` | 一个音符；加上最后一个参数就是"啵～"的滑音 |
| `knock(开始, 音高, 音量)` | 木头"咚"一声 |
| `noise(开始, 长度, 音量, 滤波类型, 频率)` | 沙沙声、水花、雪地"嘎吱" |
| `buzz(开始, 音高, 滑到, 长度, 音量, 闷度)` | 低沉的嗡嗡声、吼叫 |
| `melody(开始, [音高……], 间隔, 每个音长度, 音量)` | 一小段旋律 |

音高参考：523 是中音 do，587 re，659 mi，698 fa，784 sol，880 la，988 si，1047 高音 do。

### 第 4 步：配角色棋子（`src/pieceSets.ts`，可选）

```ts
farm: cast(['🐄', '🐔', '🏠', '🐑', '🐴', '🐣'], ['🐺', '🦊', '🏚️', '🐀', '🐗', '🐛']),
```

顺序是：王、后、车、象、马、兵。第一个列表是白方，第二个是黑方。
不写这一行也可以，这个主题就只有经典棋子。

### 检查

```bash
npx tsc --noEmit
```

没有输出就说明没有写错。再打开页面，在主题面板里选"开心农场"试试。

---

## 只换一个声音

所有音效配方在 `src/soundPacks.ts`（经典、魔法、卡通、小猪、海底）和
`src/kidSoundPacks.ts`（恐龙、太空、糖果、冰雪、独角兽）。
找到对应主题和声音名字（`select` 选子、`move` 走棋、`capture` 吃子、`castle` 易位、
`check` 将军、`win` 将死、`undo` 悔棋），改里面的数字就行。

## 换一个角色

打开 `src/pieceSets.ts`，找到主题那一行，把表情符号换掉。注意顺序：王、后、车、象、马、兵。

## 调电脑的难度

都在 `src/engine/search.ts`：

| 想改的 | 在哪里 |
|---|---|
| 小兔子更爱吃子 | `bunnyMove` 里的 `0.5`，改大一点 |
| 小狐狸少犯错 | `foxMove` 里的 `best - 120`，数字越小越少犯错 |
| 大狮子想得更久 | `lionMove` 里的 `+ 1500`（毫秒） |
| 大狮子想得更深 | `lionMove` 里的 `depth <= 4` |

电脑每一步最少"想"多久在 `src/useComputer.ts` 的 `minimumThinkMs`。

## 改文字

所有中英文文字都在 `src/i18n.ts`，中文在 `zh` 里，英文在 `en` 里，两边都要改。
要加一句新文字，先在最上面的 `Copy` 类型里加一个名字，再在 `zh` 和 `en` 里各写一遍。

## 调吃子动画

动画的快慢和幅度在 `src/effects.css`：

- `0.75s`、`0.9s`、`1.1s` 这些是每个部分的时长
- `capture-victim` 是被吃的子飞走，`capture-particle` 是炸开的小图案，`capture-cheer` 是"吃掉啦！"

炸开几个小图案、飞多远，在 `src/CaptureEffect.tsx` 的 `particleCount` 和 `distance`。

---

## 改完之后

```bash
npm run build
```

能成功打包，再提交：

```bash
git add -A
```

```bash
git commit -m "加了开心农场主题"
```

记住项目约定：每个文件不超过 200 行，每个函数不超过 50 行。
如果某个文件快写满了，就新建一个文件把一部分搬过去。
