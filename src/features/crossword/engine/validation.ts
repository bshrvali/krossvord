import type { Board, Entry, GameState } from '../types';

export function isEntryFilled(entry: Entry, state: GameState): boolean {
  return entry.cells.every((i) => state.letters[i] !== '');
}

export function isEntrySolved(board: Board, entry: Entry, state: GameState): boolean {
  return entry.cells.every((i) => state.letters[i] === board.cells[i]!.solution);
}

export function solvedEntryIds(board: Board, state: GameState): string[] {
  return board.entries.filter((e) => isEntrySolved(board, e, state)).map((e) => e.id);
}

export function incorrectCells(board: Board, state: GameState): number[] {
  return board.cells
    .filter((c) => c.solution !== null && state.letters[c.index] !== '' && state.letters[c.index] !== c.solution)
    .map((c) => c.index);
}

/** Share of letter cells holding the right letter, 0..100. Reaches 100 only when solved. */
export function completionPercent(board: Board, state: GameState): number {
  let total = 0;
  let right = 0;
  for (const cell of board.cells) {
    if (cell.solution === null) continue;
    total++;
    if (state.letters[cell.index] === cell.solution) right++;
  }
  return total === 0 ? 0 : Math.floor((right / total) * 100);
}

export function isPuzzleSolved(board: Board, state: GameState): boolean {
  return board.cells.every((c) => c.solution === null || state.letters[c.index] === c.solution);
}

/** Percentage of typed letters that were right, 0..100; null before any typing. */
export function accuracyPercent(state: GameState): number | null {
  return state.typed === 0 ? null : Math.round((state.typedCorrect / state.typed) * 100);
}
