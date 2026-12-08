import type { Difficulty } from '../features/crossword/types';
import type { HintType } from '../features/crossword/engine';

export const DAILY_REWARDS = [
  { day: 1, coins: 10, hints: 0 },
  { day: 2, coins: 15, hints: 0 },
  { day: 3, coins: 0, hints: 1 },
  { day: 4, coins: 20, hints: 0 },
  { day: 5, coins: 0, hints: 2 },
  { day: 6, coins: 30, hints: 0 },
  { day: 7, coins: 50, hints: 3 },
] as const;

/** Proposed values; the brief does not set them. */
export const HINT_COST: Record<HintType, { coins: number; credits: number }> = {
  checkWord: { coins: 5, credits: 1 },
  revealLetter: { coins: 15, credits: 1 },
  revealWord: { coins: 40, credits: 3 },
};

export const COMPLETION_COINS: Record<Difficulty, number> = { easy: 20, medium: 30, hard: 50 };
export const NO_HINT_BONUS = 10;
