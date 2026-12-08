import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as engine from '../engine';
import type { GameState, Puzzle } from '../types';

/**
 * Binds the pure engine to React. `restored` is saved progress; persist `state`
 * from `onChange`. Remount (key={puzzle.id}) to switch puzzles.
 */
export function useCrossword(puzzle: Puzzle, restored?: GameState, onChange?: (next: GameState) => void) {
  const board = useMemo(() => engine.buildBoard(puzzle), [puzzle]);
  const [state, setState] = useState<GameState>(() => restored ?? engine.createGame(board));

  const apply = useCallback((transition: (s: GameState) => GameState) => setState(transition), []);

  // Report changes after commit; state updaters must stay free of side effects.
  const reported = useRef(state);
  useEffect(() => {
    if (reported.current === state) return;
    reported.current = state;
    onChange?.(state);
  }, [state, onChange]);

  const actions = useMemo(
    () => ({
      selectCell: (index: number) => apply((s) => engine.selectCell(board, s, index)),
      selectEntry: (id: string) => apply((s) => engine.selectEntry(board, s, id)),
      toggleDirection: () => apply((s) => engine.toggleDirection(board, s)),
      stepClue: (step: 1 | -1) => apply((s) => engine.stepClue(board, s, step)),
      inputLetter: (letter: string) => apply((s) => engine.inputLetter(board, s, letter)),
      backspace: () => apply((s) => engine.backspace(board, s)),
    }),
    [apply, board],
  );

  const solved = useMemo(() => new Set(engine.solvedEntryIds(board, state)), [board, state]);

  return {
    board,
    state,
    actions,
    activeEntry: engine.activeEntry(board, state),
    solvedEntryIds: solved,
    percent: engine.completionPercent(board, state),
    isSolved: engine.isPuzzleSolved(board, state),
  };
}
