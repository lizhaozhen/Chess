# 在线对战

[English](../en/online-play.md) · **中文**

两个人在不同的设备上，通过一个分享链接下同一盘棋。
这篇讲它是怎么工作的、怎么在自己电脑上试，以及怎么把服务器放到网上。

## 工作原理

```
妈妈的浏览器 ──┐                                 ┌── 孩子的浏览器
               │  WebSocket      WebSocket       │
               └──────────►  游戏服务器  ◄────────┘
                    （Cloudflare Worker，每个对局码
                      对应一个 "ChessRoom"）
```

- **对局码在链接里**：`…/Chess/?game=K7P2QXAB`。对局码是 8 个字符，去掉了容易看错的字（没有 0/O、1/I/L）。
- **服务器保存走法列表。** 每一步都带一个序号（`ply`）。服务器检查是不是轮到你、序号对不对、这步棋合不合规则（用的是 chess.js，和网页用的同一个库），然后把新的棋局发给房间里的每个人。
- **不用注册账号。** 每个浏览器第一次会生成一个随机的玩家号并记住它，刷新后就靠它回到原来的座位。
- **座位：** 第一个人坐自己选的那边，第二个人坐另一边，再来的人只能观战。
- **自动清理：** 24 小时没人动的对局会被删除。
- **照顾小朋友：** 没有聊天功能，服务器不保存任何个人信息。
- **只有我们的网站能连：** 服务器只接受 `ALLOWED_ORIGINS`（在 `server/wrangler.toml` 里）列出的网页。

### 代码在哪里

| 文件夹 / 文件 | 做什么 |
|---|---|
| `shared/protocol.ts` | 网页和服务器之间的消息格式，以及对收到的消息做检查 |
| `shared/room.ts` | 房间规则：谁坐哪边、哪些走法能接受、认输。都是普通函数，有完整的单元测试 |
| `shared/replay.ts` | 按走法列表重建棋局（网页和服务器共用） |
| `shared/origins.ts` | 哪些网页可以连接 |
| `server/index.ts` | 服务器的大门：把 `/room/<对局码>` 交给对应的房间 |
| `server/room.ts` | 一个对局房间（Cloudflare Durable Object）：保存走法，有变化就通知所有人 |
| `src/online/roomLink.ts` | 对局码、链接、玩家号，以及地址栏里是哪一局 |
| `src/online/connection.ts` | 保持 WebSocket 连接，断了会重连（隔 1、2、4… 最多 10 秒） |
| `src/online/useOnlineGame.ts` | 棋盘用的在线对局：你走的棋马上显示，和服务器不一致时以服务器为准 |
| `src/online/OnlineInvite.tsx` / `OnlinePanel.tsx` / `OnlineGame.tsx` | "和好友在线下"卡片、对局码和链接按钮、在线对局页面 |

## 在自己电脑上试

在两个终端里分别运行网页和服务器：

```bash
npm run dev
```

```bash
npm run server
```

打开网页，在 **和好友在线下** 里选一边，然后用**无痕（隐私）窗口**或者另一台设备打开链接。

> 同一个普通浏览器里的两个标签页共用一个玩家号，所以第二个标签页会坐到和第一个一样的位置。
> 这是故意的：网页关掉再打开时，就是靠这个回到原来的座位。

## 把服务器放到网上

需要一个免费的 [Cloudflare](https://www.cloudflare.com/) 账号。

1. 在终端里登录（会打开一个浏览器窗口）：

   ```bash
   npx wrangler login
   ```

2. 发布服务器：

   ```bash
   npm run server:deploy
   ```

   它会显示一个地址，类似 `https://family-chess-rooms.<你的名字>.workers.dev`。

3. 告诉网站服务器在哪：在 GitHub 上打开仓库的 **Settings → Secrets and variables → Actions → Variables**，
   新建一个名叫 `ONLINE_SERVER_URL` 的变量，值填上面那个地址。

4. 重新发布网站：随便推送一个改动，或者在 **Actions** 页面手动运行 **Deploy to GitHub Pages**。

如果网页不是放在 `https://lizhaozhen.github.io`，要把那个地址加到 `server/wrangler.toml` 的 `ALLOWED_ORIGINS` 里，再发布一次服务器。

> 在中国大陆，`workers.dev` 的地址可能很慢或者打不开。在 Cloudflare 上绑一个自己的域名可能会好一些，建议先在大陆实际测一下。

## 第一版还没有的

悔棋要对方同意、再来一局自动换边、二维码和表情反应，计划放在下一版。
