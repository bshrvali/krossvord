# AZ Crossword

Offline Azerbaijani crossword game (Expo SDK 58, React Native, TypeScript).

**Current state:** phases 1 and 2. The engine, puzzles and database schema work and are tested. There are no game screens yet: the app still shows the Expo starter screen.

```bash
npm install
npm test            # unit tests (needs Node 22.13+ for node:sqlite)
npm run typecheck
npm run puzzles     # rebuild puzzles.json from scripts/words.txt
npm start
```

Plan, schema and risks: `docs/ARCHITECTURE.md`.
