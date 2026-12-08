/**
 * Hint effects on game state. Each returns null when the hint would change nothing,
 * so the caller never charges twice for the same information. Payment is not done here.
 */
import type { Board, CellMark, GameState } from '../types';
import { activeEntry } from './game';

export type HintType = 'revealLetter' | 'revealWord' | 'checkWord';

function reveal(board: Board, state: GameState, indices: number[]): GameState | null {
  const pending = indices.filter((i) => state.marks[i] !== 'revealed' && state.marks[i] !== 'correct');
  if (pending.every((i) => state.letters[i] === board.cells[i]!.solution)) return null;
  const letters = state.letters.slice();
  const marks = state.marks.slice();
  for (const i of pending) {
    letters[i] = board.cells[i]!.solution!;
    marks[i] = 'revealed';
  }
  return { ...state, letters, marks, hintsUsed: state.hintsUsed + 1 };
}

function check(board: Board, state: GameState, indices: number[]): GameState | null {
  const unchecked = indices.filter((i) => state.letters[i] !== '' && state.marks[i] === 'none');
  if (unchecked.length === 0) return null;
  const marks: CellMark[] = state.marks.slice();
  for (const i of unchecked) {
    marks[i] = state.letters[i] === board.cells[i]!.solution ? 'correct' : 'wrong';
  }
  return { ...state, marks, hintsUsed: state.hintsUsed + 1 };
}

export function applyHint(board: Board, state: GameState, type: HintType): GameState | null {
  if (type === 'revealLetter') return reveal(board, state, [state.selected]);
  const { cells } = activeEntry(board, state);
  return type === 'revealWord' ? reveal(board, state, cells) : check(board, state, cells);
}
