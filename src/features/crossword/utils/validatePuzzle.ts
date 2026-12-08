import { isAzLetter, toLowerAz } from '../../../utils/azerbaijani';
import { daysBetween } from '../../../utils/bakuDate';
import { BLOCK, findSlots } from '../engine/grid';
import type { Clue, Puzzle } from '../types';

/**
 * Checks structure: dimensions, alphabet, numbering, clue/grid agreement and
 * connectivity. It cannot judge spelling or whether a clue is factually right.
 */
export function validatePuzzle(puzzle: Puzzle): string[] {
  const errors: string[] = [];
  const grid = puzzle.rows.map((r) => Array.from(r));

  if (grid.length !== puzzle.height) errors.push('height does not match rows');
  grid.forEach((line, r) => {
    if (line.length !== puzzle.width) errors.push(`row ${r}: wrong width`);
    for (const ch of line) {
      if (ch !== BLOCK && !isAzLetter(ch)) errors.push(`row ${r}: invalid character "${ch}"`);
    }
  });
  try {
    daysBetween(puzzle.date, puzzle.date);
  } catch {
    errors.push(`invalid date "${puzzle.date}"`);
  }

  const key = (c: Pick<Clue, 'number' | 'direction'>) => `${c.number}-${c.direction}`;
  const clues = [...puzzle.across, ...puzzle.down];
  const byKey = new Map(clues.map((c) => [key(c), c]));
  if (byKey.size !== clues.length) errors.push('duplicate clue numbers');
  if (puzzle.across.some((c) => c.direction !== 'across') || puzzle.down.some((c) => c.direction !== 'down')) {
    errors.push('clue listed under the wrong direction');
  }

  const slots = findSlots(puzzle.rows);
  for (const slot of slots) {
    const clue = byKey.get(key(slot));
    if (!clue) {
      errors.push(`${key(slot)} (${slot.answer}): word in grid has no clue`);
      continue;
    }
    if (clue.row !== slot.row || clue.col !== slot.col) errors.push(`${key(slot)}: wrong start cell`);
    if (clue.length !== slot.length) errors.push(`${key(slot)}: wrong length`);
    if (clue.answer !== slot.answer) errors.push(`${key(slot)}: answer "${clue.answer}" but grid "${slot.answer}"`);
    if (!clue.text.trim()) errors.push(`${key(slot)}: empty clue`);
    if (toLowerAz(clue.text).includes(toLowerAz(clue.answer)) && clue.length > 3) {
      errors.push(`${key(slot)}: clue gives away the answer`);
    }
  }
  const slotKeys = new Set(slots.map(key));
  for (const clue of clues) if (!slotKeys.has(key(clue))) errors.push(`${key(clue)}: clue has no word in grid`);

  const answers = slots.map((s) => s.answer);
  if (new Set(answers).size !== answers.length) errors.push('answer repeated');

  // Every letter cell must be reachable from every other one.
  const open = new Set<string>();
  grid.forEach((line, r) => line.forEach((ch, c) => ch !== BLOCK && open.add(`${r},${c}`)));
  const queue = [...open].slice(0, 1);
  const seen = new Set(queue);
  while (queue.length) {
    const [r, c] = queue.pop()!.split(',').map(Number) as [number, number];
    for (const n of [`${r + 1},${c}`, `${r - 1},${c}`, `${r},${c + 1}`, `${r},${c - 1}`]) {
      if (open.has(n) && !seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  if (seen.size !== open.size || open.size === 0) errors.push('grid is not connected');

  return errors;
}
