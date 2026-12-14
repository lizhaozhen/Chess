import type { Locale } from '../i18n';

export type OnlineCopy = {
  mode: string; inviteTitle: string; inviteHint: string; random: string; unavailable: string;
  gameCode: string; copyLink: string; copied: string; share: string; shareText: string;
  connecting: string; reconnecting: string; waiting: string; friendHere: string; friendAway: string; watching: string;
  friend: string; resign: string; resignConfirm: string; leave: string;
  youResigned: string; friendResigned: string; sideResigned: string; hints: string[];
};

export const onlineCopy: Record<Locale, OnlineCopy> = {
  en: {
    mode: 'Online with a friend', inviteTitle: '🌐 Play a friend online', inviteHint: 'Make a game link and send it to a friend. Pick your side:',
    random: 'Random', unavailable: 'Online play isn’t set up on this site yet.',
    gameCode: 'Game code', copyLink: 'Copy link', copied: 'Copied!', share: 'Share', shareText: 'Come play chess with me!',
    connecting: 'Connecting…', reconnecting: 'Connection lost. Reconnecting…', waiting: 'Waiting for your friend to open the link…',
    friendHere: 'Your friend is here. Have fun!', friendAway: 'Your friend is offline right now.', watching: 'Both sides are taken, so you’re watching.',
    friend: 'Friend', resign: 'Resign', resignConfirm: 'Resign this game?', leave: 'Leave',
    youResigned: 'You resigned', friendResigned: 'Your friend resigned. You win! 🎉', sideResigned: '{side} resigned',
    hints: ['Your moves appear on your friend’s screen right away.', 'Closed the page by mistake? Open the same link to get your seat back.'],
  },
  zh: {
    mode: '和好友在线下', inviteTitle: '🌐 和好友在线下', inviteHint: '生成一个对局链接发给好友。选你执哪一方：',
    random: '随机', unavailable: '这个网站还没有开通在线对战。',
    gameCode: '对局码', copyLink: '复制链接', copied: '已复制！', share: '分享', shareText: '来和我下盘棋吧！',
    connecting: '连接中…', reconnecting: '连接断了，正在重连…', waiting: '等好友打开链接…',
    friendHere: '好友来啦，开始吧！', friendAway: '好友现在不在线。', watching: '两边都有人了，你在观战。',
    friend: '好友', resign: '认输', resignConfirm: '确定认输吗？', leave: '离开',
    youResigned: '你认输了', friendResigned: '好友认输了，你赢啦！🎉', sideResigned: '{side}认输',
    hints: ['你走的每一步，好友那边马上就能看到。', '不小心关掉了？重新打开同一个链接，就能回到原来的座位。'],
  },
};
