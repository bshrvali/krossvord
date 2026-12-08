import type { DateKey } from '../../../utils/bakuDate';

export type Direction = 'across' | 'down';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Position {
  row: number;
  col: number;
}

export interface Clue {
  number: number;
  direction: Direction;
  row: number;
  col: number;
  length: number;
  answer: string;
  text: string;
}

/** Bundled, immutable puzzle content. '#' is a blocked cell. */
export interface Puzzle {
  id: string;
  title: string;
  difficulty: Difficulty;
  width: number;
  height: number;
  rows: string[];
  across: Clue[];
  down: Clue[];
  /** First date this puzzle is the daily puzzle. */
  date: DateKey;
}

export interface Entry extends Clue {
  id: string; // e.g. '3-across'
  cells: number[]; // flat indices: row * width + col
}

export interface Cell extends Position {
  index: number;
  solution: string | null; // null = blocked
  number: number | null;
  acrossId: string | null;
  downId: string | null;
}

export interface Board {
  puzzleId: string;
  width: number;
  height: number;
  cells: Cell[];
  entries: Entry[]; // across by number, then down by number
  byId: Record<string, Entry>;
}

export type CellMark = 'none' | 'revealed' | 'correct' | 'wrong';

/** Mutable player state. Plain JSON so it can be persisted as is. */
export interface GameState {
  letters: string[]; // '' = empty
  marks: CellMark[];
  selected: number;
  direction: Direction;
  typed: number;
  typedCorrect: number;
  hintsUsed: number;
}
