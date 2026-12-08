import { PUZZLES } from '../src/data/puzzles';
import { buildBoard } from '../src/features/crossword/engine';
import { validatePuzzle } from '../src/features/crossword/utils/validatePuzzle';
import { DAILY_EPOCH, dailyPuzzle } from '../src/features/daily/dailyPuzzle';
import { addDays } from '../src/utils/bakuDate';

describe('bundled puzzles', () => {
  it('has ten with unique ids and all difficulties', () => {
    expect(PUZZLES).toHaveLength(10);
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(10);
    expect(new Set(PUZZLES.map((p) => p.difficulty)).size).toBe(3);
  });
  it.each(PUZZLES.map((p) => [p.id, p] as const))('%s is structurally valid', (_, puzzle) => {
    expect(validatePuzzle(puzzle)).toEqual([]);
    expect(() => buildBoard(puzzle)).not.toThrow();
  });
});

describe('validator catches broken content', () => {
  const copy = () => JSON.parse(JSON.stringify(PUZZLES[0])) as (typeof PUZZLES)[number];
  it.each([
    ['wrong answer', (p: ReturnType<typeof copy>) => { p.across[0]!.answer = 'XXX'; }],
    ['wrong number', (p: ReturnType<typeof copy>) => { p.across[0]!.number = 99; }],
    ['wrong length', (p: ReturnType<typeof copy>) => { p.down[0]!.length += 1; }],
    ['missing clue', (p: ReturnType<typeof copy>) => { p.down.pop(); }],
    ['bad letter', (p: ReturnType<typeof copy>) => { p.rows[0] = p.rows[0]!.replace(/[^#]/, 'W'); }],
  ])('%s', (_, damage) => {
    const puzzle = copy();
    damage(puzzle);
    expect(validatePuzzle(puzzle).length).toBeGreaterThan(0);
  });
});

describe('daily rotation', () => {
  it('is deterministic, repeats after the set, and has nothing before launch', () => {
    expect(dailyPuzzle(PUZZLES, '2026-12-09')!.id).toBe('az-009');
    expect(dailyPuzzle(PUZZLES, addDays(DAILY_EPOCH, 10))!.id).toBe('az-001');
    expect(dailyPuzzle(PUZZLES, '2026-11-30')).toBeNull();
  });
  it('matches the first date stored on each puzzle', () => {
    for (const p of PUZZLES) expect(dailyPuzzle(PUZZLES, p.date)!.id).toBe(p.id);
  });
});
