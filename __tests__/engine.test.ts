import * as engine from '../src/features/crossword/engine';
import type { GameState, Puzzle } from '../src/features/crossword/types';

// A fixture for engine mechanics:  BAL / A#I / LİL
const puzzle: Puzzle = {
  id: 'fixture',
  title: 'Sınaq',
  difficulty: 'easy',
  width: 3,
  height: 3,
  rows: ['BAL', 'A#İ', 'LİL'],
  across: [
    { number: 1, direction: 'across', row: 0, col: 0, length: 3, answer: 'BAL', text: 'a' },
    { number: 3, direction: 'across', row: 2, col: 0, length: 3, answer: 'LİL', text: 'b' },
  ],
  down: [
    { number: 1, direction: 'down', row: 0, col: 0, length: 3, answer: 'BAL', text: 'c' },
    { number: 2, direction: 'down', row: 0, col: 2, length: 3, answer: 'LİL', text: 'd' },
  ],
  date: '2026-12-01',
};
const board = engine.buildBoard(puzzle);
const start = () => engine.createGame(board);
const type = (state: GameState, text: string) =>
  Array.from(text).reduce((s, ch) => engine.inputLetter(board, s, ch), state);

describe('grid', () => {
  it('numbers cells in reading order', () => {
    expect(engine.findSlots(puzzle.rows).map((s) => [s.number, s.direction, s.answer])).toEqual([
      [1, 'across', 'BAL'], [1, 'down', 'BAL'], [2, 'down', 'LİL'], [3, 'across', 'LİL'],
    ]);
    expect(board.cells.map((c) => c.number)).toEqual([1, null, 2, null, null, null, 3, null, null]);
  });
  it('links crossing cells to both words', () => {
    expect(board.cells[0]).toMatchObject({ acrossId: '1-across', downId: '1-down' });
    expect(board.cells[4]!.solution).toBeNull();
  });
});

describe('navigation', () => {
  it('toggles direction on a second tap at a crossing only', () => {
    expect(engine.selectCell(board, start(), 0).direction).toBe('down');
    const middle = engine.selectCell(board, start(), 1);
    expect(engine.selectCell(board, middle, 1).direction).toBe('across');
    expect(engine.toggleDirection(board, middle)).toBe(middle);
  });
  it('ignores blocked cells', () => {
    const s = start();
    expect(engine.selectCell(board, s, 4)).toBe(s);
  });
  it('advances while typing and jumps to the next unfinished clue', () => {
    expect(type(start(), 'b').selected).toBe(1);
    const done = type(start(), 'bal');
    expect(engine.activeEntry(board, done).id).toBe('3-across');
  });
  it('accepts lower-case dotted i', () => {
    const s = engine.selectEntry(board, start(), '3-across');
    expect(type(s, 'lil').letters.slice(6)).toEqual(['L', 'İ', 'L']);
  });
  it('backspaces the current letter, then the previous one', () => {
    const s = type(start(), 'ba'); // cursor on the empty third cell
    const once = engine.backspace(board, s);
    expect(once.selected).toBe(1);
    expect(once.letters.slice(0, 3)).toEqual(['B', '', '']);
  });
  it('wraps between clues both ways', () => {
    expect(engine.activeEntry(board, engine.stepClue(board, start(), -1)).id).toBe('2-down');
  });
});

describe('validation', () => {
  it('detects solved words, errors, progress and completion', () => {
    const wrong = type(start(), 'bax');
    expect(engine.solvedEntryIds(board, wrong)).toEqual([]);
    expect(engine.incorrectCells(board, wrong)).toEqual([2]);
    expect(engine.completionPercent(board, wrong)).toBe(25);
    expect(engine.accuracyPercent(wrong)).toBe(67);

    let s = start();
    // The cursor skips filled cells, so type only the letters each word is still missing.
    for (const entry of board.entries) {
      const missing = entry.cells.filter((i) => s.letters[i] === '').map((i) => board.cells[i]!.solution);
      s = type(engine.selectEntry(board, s, entry.id), missing.join(''));
    }
    expect(engine.isPuzzleSolved(board, s)).toBe(true);
    expect(engine.completionPercent(board, s)).toBe(100);
    expect(engine.solvedEntryIds(board, s)).toHaveLength(4);
  });
  it('survives a JSON round trip', () => {
    const s = type(start(), 'ba');
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});

describe('hints', () => {
  it('reveals a letter once and locks it', () => {
    const s = engine.applyHint(board, start(), 'revealLetter')!;
    expect([s.letters[0], s.marks[0], s.hintsUsed]).toEqual(['B', 'revealed', 1]);
    expect(engine.applyHint(board, s, 'revealLetter')).toBeNull();
    expect(engine.inputLetter(board, s, 'x').letters[0]).toBe('B');
    expect(engine.backspace(board, s).letters[0]).toBe('B');
  });
  it('reveals a word', () => {
    const s = engine.applyHint(board, start(), 'revealWord')!;
    expect(s.letters.slice(0, 3)).toEqual(['B', 'A', 'L']);
    expect(engine.applyHint(board, s, 'revealWord')).toBeNull();
  });
  it('checks a word without charging twice', () => {
    expect(engine.applyHint(board, start(), 'checkWord')).toBeNull();
    const typed = engine.selectEntry(board, type(start(), 'bax'), '1-across');
    const s = engine.applyHint(board, typed, 'checkWord')!;
    expect(s.marks.slice(0, 3)).toEqual(['correct', 'correct', 'wrong']);
    expect(engine.applyHint(board, s, 'checkWord')).toBeNull();
  });
});
