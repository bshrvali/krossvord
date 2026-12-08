import type { Board, Cell, Direction, Entry, Puzzle } from '../types';

export const BLOCK = '#';

export interface Slot {
  number: number;
  direction: Direction;
  row: number;
  col: number;
  length: number;
  answer: string;
}

/**
 * Standard newspaper numbering: scan left to right, top to bottom; a cell gets the
 * next number if it starts an across or a down word of two or more letters.
 */
export function findSlots(rows: readonly string[]): Slot[] {
  const grid = rows.map((r) => Array.from(r));
  const open = (r: number, c: number) => {
    const ch = grid[r]?.[c];
    return ch !== undefined && ch !== BLOCK;
  };
  const slots: Slot[] = [];
  let next = 1;
  grid.forEach((line, row) => {
    line.forEach((_, col) => {
      if (!open(row, col)) return;
      const starts: Direction[] = [];
      if (!open(row, col - 1) && open(row, col + 1)) starts.push('across');
      if (!open(row - 1, col) && open(row + 1, col)) starts.push('down');
      if (starts.length === 0) return;
      for (const direction of starts) {
        const dr = direction === 'down' ? 1 : 0;
        const dc = direction === 'across' ? 1 : 0;
        let answer = '';
        for (let i = 0; open(row + dr * i, col + dc * i); i++) {
          answer += grid[row + dr * i]![col + dc * i]!;
        }
        slots.push({ number: next, direction, row, col, length: Array.from(answer).length, answer });
      }
      next++;
    });
  });
  return slots;
}

export function entryId(number: number, direction: Direction): string {
  return `${number}-${direction}`;
}

/** Turns validated puzzle content into the indexed structure the game uses. */
export function buildBoard(puzzle: Puzzle): Board {
  const { width, height } = puzzle;
  const cells: Cell[] = [];
  for (let row = 0; row < height; row++) {
    const line = Array.from(puzzle.rows[row] ?? '');
    for (let col = 0; col < width; col++) {
      const ch = line[col] ?? BLOCK;
      cells.push({
        index: row * width + col,
        row,
        col,
        solution: ch === BLOCK ? null : ch,
        number: null,
        acrossId: null,
        downId: null,
      });
    }
  }

  const entries: Entry[] = [...puzzle.across, ...puzzle.down].map((clue) => {
    const step = clue.direction === 'across' ? 1 : width;
    const start = clue.row * width + clue.col;
    const id = entryId(clue.number, clue.direction);
    const indices = Array.from({ length: clue.length }, (_, i) => start + i * step);
    for (const index of indices) {
      const cell = cells[index];
      if (!cell || cell.solution === null) throw new Error(`${puzzle.id} ${id}: clue leaves the grid`);
      if (clue.direction === 'across') cell.acrossId = id;
      else cell.downId = id;
    }
    cells[start]!.number = clue.number;
    return { ...clue, id, cells: indices };
  });

  return {
    puzzleId: puzzle.id,
    width,
    height,
    cells,
    entries,
    byId: Object.fromEntries(entries.map((e) => [e.id, e])),
  };
}
