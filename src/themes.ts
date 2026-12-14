import { useEffect, useState } from 'react';
import type { Locale } from './i18n';
import { playSound, setSoundPack } from './sounds';
import type { PackId } from './sounds';

export type ThemeId = 'classic' | 'wizard' | 'cartoon' | 'piggy' | 'ocean' | 'dino' | 'space' | 'candy' | 'snow' | 'unicorn';

export const themes: { id: ThemeId; icon: string; sound: PackId; burst: string[]; name: Record<Locale, string> }[] = [
  { id: 'classic', sound: 'wood', burst: ['✨', '⭐', '💥'], icon: '♞', name: { zh: '经典木纹', en: 'Classic' } },
  { id: 'wizard', sound: 'magic', burst: ['✨', '🌟', '💫'], icon: '🪄', name: { zh: '魔法学院', en: 'Wizard Academy' } },
  { id: 'cartoon', sound: 'cartoon', burst: ['💥', '⭐', '🎉'], icon: '🎈', name: { zh: '卡通乐园', en: 'Cartoon Land' } },
  { id: 'piggy', sound: 'piggy', burst: ['💖', '🌸', '✨'], icon: '🐷', name: { zh: '粉红小猪', en: 'Pink Piggy' } },
  { id: 'ocean', sound: 'ocean', burst: ['🫧', '💧', '🐚'], icon: '🐠', name: { zh: '海底世界', en: 'Under the Sea' } },
  { id: 'dino', sound: 'dino', burst: ['💥', '🦴', '🍃'], icon: '🦖', name: { zh: '恐龙世界', en: 'Dino World' } },
  { id: 'space', sound: 'space', burst: ['💥', '✨', '☄️'], icon: '🚀', name: { zh: '太空探险', en: 'Space Adventure' } },
  { id: 'candy', sound: 'candy', burst: ['🍬', '🍭', '✨'], icon: '🍭', name: { zh: '糖果王国', en: 'Candy Kingdom' } },
  { id: 'snow', sound: 'snow', burst: ['❄️', '✨', '💨'], icon: '☃️', name: { zh: '冰雪世界', en: 'Snowland' } },
  { id: 'unicorn', sound: 'unicorn', burst: ['🌈', '✨', '💖'], icon: '🦄', name: { zh: '彩虹独角兽', en: 'Rainbow Unicorn' } },
];

const storageKey = 'chess-theme';

function savedTheme(): ThemeId {
  const saved = localStorage.getItem(storageKey);
  return themes.some((theme) => theme.id === saved) ? (saved as ThemeId) : 'classic';
}

function soundPackOf(theme: ThemeId): PackId {
  return themes.find((option) => option.id === theme)?.sound ?? 'wood';
}

// The colors live in themes.css; here we set <html data-theme="...">, pick the sounds and remember the choice.
export function useTheme() {
  const [theme, setTheme] = useState<ThemeId>(savedTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(storageKey, theme);
    setSoundPack(soundPackOf(theme));
  }, [theme]);

  // Switching themes plays the new theme's move sound so you can hear it right away.
  function chooseTheme(next: ThemeId) {
    setSoundPack(soundPackOf(next));
    playSound('move');
    setTheme(next);
  }
  return [theme, chooseTheme] as const;
}
