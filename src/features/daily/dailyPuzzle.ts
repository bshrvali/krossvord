import { daysBetween, type DateKey } from '../../utils/bakuDate';
import type { Puzzle } from '../crossword/types';

/** First daily puzzle; the archive starts here. */
export const DAILY_EPOCH: DateKey = '2026-12-01';

/**
 * Same Baku date gives the same puzzle on every device with the same app version.
 * The bundled set repeats once exhausted, so ship more content before release.
 */
export function dailyPuzzle(puzzles: readonly Puzzle[], date: DateKey): Puzzle | null {
  const day = daysBetween(DAILY_EPOCH, date);
  return day < 0 || puzzles.length === 0 ? null : puzzles[day % puzzles.length]!;
}
