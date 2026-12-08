# AZ Crossword: architecture and plan

## 1. Requirements analysis
Offline-first Azerbaijani crossword for iOS and Android: daily, archive and practice modes, a coin and hint economy, a 7-day reward cycle, streaks, achievements, local notifications. No backend in the MVP.

Points the brief leaves open, with the choice made (change any of them):

| Question | Choice |
|---|---|
| Login streak or play streak? | Both: `daily_streaks.kind` = `reward` or `play`. "7 Gün Ardıcıl" uses `play`. |
| A reward day is missed | Cycle restarts at day 1; best streak is kept. |
| Hint prices | Check 5 coins / 1 credit, letter 15 / 1, word 40 / 3. Credits are spent first. |
| When does a word show a checkmark? | As soon as it is correct. "Check word" is for finding which letters are wrong. |
| Grid style | Criss-cross with black cells: not every letter is crossed. At most 11 columns, so cells stay tappable. |
| Daily content beyond 10 puzzles | The set repeats. More content is needed before store release. |
| Clock changes | Claims are refused for a date on or before the last claimed date. This deters, it does not secure. |

## 2. Architecture
```
screens (src/app, Expo Router)
  -> feature components and hooks
    -> Zustand stores (session state in memory)
      -> domain logic (pure TypeScript: engine, rewards, streaks)
      -> repositories (the only code that runs SQL)
           -> expo-sqlite
```
* Domain logic imports neither React Native nor SQLite, so it is tested in Node.
* SQLite is the source of truth. Stores are rebuilt from it at launch.
* Every currency change is one transaction: ledger row, balance update and the reason (claim, completion, hint). A unique `idempotency_key` makes a retry harmless.
* Autosave: debounced on each move, flushed when the app goes to the background.
* Future sync: repositories are the seam; ledgers are append-only. Ids will need to become globally unique at that point.

## 3. Database
SQL: `src/database/schema/v1.ts`. Version: `PRAGMA user_version`.

| Table | Key | Guarantees |
|---|---|---|
| player_profile | id = 1 | coins and hint credits >= 0 |
| puzzles | id | bundled content, stored as JSON |
| puzzle_progress | session_key (`daily:2026-12-09`, `practice:az-003`) | FK to puzzles |
| completed_puzzles | id | one daily completion per date |
| reward_claims | claim_date | one claim per Baku day |
| coin_transactions | id | unique idempotency_key, balance_after >= 0 |
| hint_transactions | id | unique idempotency_key |
| daily_streaks | kind | current and best |
| achievements / player_achievements | id | FK |
| app_settings | key | |

## 4. Puzzle model
```ts
Puzzle { id, title, difficulty, width, height, rows: string[] /* '#' = block */,
         across: Clue[], down: Clue[], date }
Clue   { number, direction, row, col, length, answer, text }
```
`buildBoard` turns it into indexed cells and entries. Player state (`GameState`) is separate plain JSON.
`validatePuzzle` checks dimensions, alphabet, numbering, clue/grid agreement, repeats and connectivity. It cannot check spelling or facts: a native speaker has to review `scripts/words.txt`.

## 5. Phases
| Phase | Content | Status |
|---|---|---|
| 1 | Architecture, models, schema, design tokens | done |
| 2 | Engine, hint effects, tests, 10 puzzles | done |
| 3 | Navigation and main screens | next |
| 4 | Grid, keyboard, clue panel, completion | |
| 5 | Rewards, coins, paid hints, streaks, achievements | |
| 6 | Repositories, autosave, restore (schema and migration runner exist) | |
| 7 | Animations, haptics, notifications, accessibility | |
| 8 | Device QA, offline check, app.config.ts, eas.json | |

Screens in phases 3-5 need stored data, so each repository will be written with the first screen that uses it. Phase 6 then covers restore and hardening.

## 6. Risks
| Risk | Mitigation |
|---|---|
| `i/İ`, `ı/I` and look-alike Ə code points | Own case mapping and input cleanup (`utils/azerbaijani.ts`) |
| Time zone support in Hermes | Fixed UTC+4 arithmetic; revisit if Azerbaijan changes its clock rules |
| expo-sqlite exclusive transactions use a new connection with foreign keys off | Own serialized `inTransaction` on the main connection |
| Hardware keyboard on tablets | Hidden TextInput with the soft keyboard suppressed; needs a real device test |
| Grid re-rendering on mid-range Android | Memoized cells that receive only their own letter, mark and highlight |
| Small screens: grid + clue + keyboard | Active clue bar by default, full clue list on demand; size cells from measured space |
| SDK 58 APIs differ from older examples | Check installed type definitions and versioned docs before use |
| `react-dom` peer conflict during install | `react-dom` pinned to the React version |
