/** Pure state transitions. No React and no storage in this file. */
import { toGridLetter } from '../../../utils/azerbaijani';
import type { Board, Direction, Entry, GameState } from '../types';
import { isEntryFilled } from './validation';

export function createGame(board: Board): GameState {
  const first = board.entries[0]!;
  return {
    letters: board.cells.map(() => ''),
    marks: board.cells.map(() => 'none'),
    selected: first.cells[0]!,
    direction: first.direction,
    typed: 0,
    typedCorrect: 0,
    hintsUsed: 0,
  };
}

const other = (d: Direction): Direction => (d === 'across' ? 'down' : 'across');

function entryAt(board: Board, index: number, direction: Direction): Entry | null {
  const cell = board.cells[index];
  const id = direction === 'across' ? cell?.acrossId : cell?.downId;
  return id ? board.byId[id]! : null;
}

export function activeEntry(board: Board, state: GameState): Entry {
  return (
    entryAt(board, state.selected, state.direction) ?? entryAt(board, state.selected, other(state.direction))!
  );
}

/** Tapping the selected cell again switches direction where two words cross. */
export function selectCell(board: Board, state: GameState, index: number): GameState {
  const cell = board.cells[index];
  if (!cell || cell.solution === null) return state;
  const wanted = index === state.selected ? other(state.direction) : state.direction;
  const direction = entryAt(board, index, wanted) ? wanted : other(wanted);
  return { ...state, selected: index, direction };
}

export function toggleDirection(board: Board, state: GameState): GameState {
  const direction = other(state.direction);
  return entryAt(board, state.selected, direction) ? { ...state, direction } : state;
}

/** Selects a clue and focuses its first empty cell. */
export function selectEntry(board: Board, state: GameState, id: string): GameState {
  const entry = board.byId[id];
  if (!entry) return state;
  const selected = entry.cells.find((i) => state.letters[i] === '') ?? entry.cells[0]!;
  return { ...state, selected, direction: entry.direction };
}

/** Moves to the next or previous clue; optionally skips clues that are already full. */
export function stepClue(board: Board, state: GameState, step: 1 | -1, onlyUnfilled = false): GameState {
  const count = board.entries.length;
  const from = board.entries.indexOf(activeEntry(board, state));
  for (let k = 1; k <= count; k++) {
    const entry = board.entries[(((from + step * k) % count) + count) % count]!;
    if (!onlyUnfilled || !isEntryFilled(entry, state)) return selectEntry(board, state, entry.id);
  }
  return state;
}

function write(state: GameState, index: number, letter: string): Pick<GameState, 'letters' | 'marks'> {
  const letters = state.letters.slice();
  const marks = state.marks.slice();
  letters[index] = letter;
  marks[index] = 'none';
  return { letters, marks };
}

/** Revealed and verified-correct letters cannot be overwritten. */
const isLocked = (state: GameState, index: number) =>
  state.marks[index] === 'revealed' || state.marks[index] === 'correct';

export function inputLetter(board: Board, state: GameState, input: string): GameState {
  const letter = toGridLetter(input);
  if (!letter) return state;
  const entry = activeEntry(board, state);
  const here = state.selected;
  let next = state;
  if (!isLocked(state, here) && state.letters[here] !== letter) {
    next = {
      ...state,
      ...write(state, here, letter),
      typed: state.typed + 1,
      typedCorrect: state.typedCorrect + (letter === board.cells[here]!.solution ? 1 : 0),
    };
  }
  return advance(board, next, entry);
}

/** Next empty cell after the cursor, then earlier gaps, then the next unfinished clue. */
function advance(board: Board, state: GameState, entry: Entry): GameState {
  const at = entry.cells.indexOf(state.selected);
  const after = entry.cells.slice(at + 1);
  const empty = [...after, ...entry.cells.slice(0, at)].find((i) => state.letters[i] === '');
  if (empty !== undefined) return { ...state, selected: empty, direction: entry.direction };
  // Word is full: keep stepping so the player can overtype, jump on from the last cell.
  if (after.length > 0) return { ...state, selected: after[0]!, direction: entry.direction };
  return stepClue(board, state, 1, true);
}

/** Erases the current letter, or steps back and erases when the cell is already empty. */
export function backspace(board: Board, state: GameState): GameState {
  const here = state.selected;
  if (state.letters[here] !== '' && !isLocked(state, here)) {
    return { ...state, ...write(state, here, '') };
  }
  const entry = activeEntry(board, state);
  const previous = entry.cells[entry.cells.indexOf(here) - 1];
  if (previous === undefined) return state;
  const moved = { ...state, selected: previous, direction: entry.direction };
  return isLocked(state, previous) ? moved : { ...moved, ...write(moved, previous, '') };
}
