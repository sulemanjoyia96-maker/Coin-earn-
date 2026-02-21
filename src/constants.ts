import { LevelConfig, Theme } from "./types";

export const COLORS = [
  '#FF5F5F', // Red
  '#5FFF5F', // Green
  '#5F5FFF', // Blue
  '#FFFF5F', // Yellow
  '#FF5FFF', // Purple
  '#5FFFFF', // Cyan
];

export const THEMES: Record<Theme, { bg: string; bubble: string[] }> = {
  Garden: {
    bg: 'bg-emerald-50',
    bubble: ['#4ade80', '#22c55e', '#16a34a', '#facc15'],
  },
  Space: {
    bg: 'bg-slate-900',
    bubble: ['#818cf8', '#6366f1', '#4f46e5', '#c084fc'],
  },
  Ice: {
    bg: 'bg-sky-50',
    bubble: ['#7dd3fc', '#38bdf8', '#0ea5e9', '#ffffff'],
  },
  Fire: {
    bg: 'bg-orange-50',
    bubble: ['#fb923c', '#f97316', '#ea580c', '#facc15'],
  },
};

export const LEVELS: LevelConfig[] = Array.from({ length: 50 }, (_, i) => {
  const id = i + 1;
  let difficulty: 'Easy' | 'Medium' | 'Hard' = 'Easy';
  if (id > 10) difficulty = 'Medium';
  if (id > 30) difficulty = 'Hard';

  let theme: Theme = 'Garden';
  if (id > 10) theme = 'Ice';
  if (id > 20) theme = 'Space';
  if (id > 35) theme = 'Fire';

  return {
    id,
    target: 10 + id * 2,
    targetColor: id % 3 === 0 ? COLORS[id % COLORS.length] : undefined,
    timeLimit: id > 5 ? Math.max(30, 60 - id) : undefined,
    difficulty,
    theme,
  };
});

export const CONVERSION_RATES = [
  { coins: 2000, money: 50 },
  { coins: 5000, money: 150 },
  { coins: 10000, money: 400 },
];

export const REWARDS = {
  LEVEL_WIN: 20,
  STREAK_BONUS: 10,
  DAILY_LOGIN: 5,
  AD_REWARD: 15,
  TOURNAMENT_WIN: 100,
  REFERRAL_BONUS: 50,
};
