export const SCHEMA_V1 = `
CREATE TABLE player_profile (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  name          TEXT    NOT NULL DEFAULT 'Oyunçu',
  avatar        TEXT    NOT NULL DEFAULT 'default',
  coins         INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),
  hint_credits  INTEGER NOT NULL DEFAULT 0 CHECK (hint_credits >= 0),
  created_at    TEXT    NOT NULL
);

CREATE TABLE puzzles (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  difficulty  TEXT NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  width       INTEGER NOT NULL CHECK (width > 0),
  height      INTEGER NOT NULL CHECK (height > 0),
  content     TEXT NOT NULL
);

CREATE TABLE puzzle_progress (
  session_key  TEXT PRIMARY KEY,
  puzzle_id    TEXT NOT NULL REFERENCES puzzles(id),
  mode         TEXT NOT NULL CHECK (mode IN ('daily','archive','practice')),
  daily_date   TEXT,
  state        TEXT NOT NULL,
  elapsed_ms   INTEGER NOT NULL DEFAULT 0 CHECK (elapsed_ms >= 0),
  updated_at   TEXT NOT NULL
);
CREATE INDEX idx_progress_updated ON puzzle_progress(updated_at);

CREATE TABLE completed_puzzles (
  id             INTEGER PRIMARY KEY,
  session_key    TEXT NOT NULL,
  puzzle_id      TEXT NOT NULL REFERENCES puzzles(id),
  mode           TEXT NOT NULL CHECK (mode IN ('daily','archive','practice')),
  daily_date     TEXT,
  completed_at   TEXT NOT NULL,
  elapsed_ms     INTEGER NOT NULL,
  hints_used     INTEGER NOT NULL,
  typed          INTEGER NOT NULL,
  typed_correct  INTEGER NOT NULL,
  word_count     INTEGER NOT NULL
);
CREATE UNIQUE INDEX idx_completed_daily ON completed_puzzles(daily_date) WHERE mode = 'daily';
CREATE INDEX idx_completed_puzzle ON completed_puzzles(puzzle_id);

CREATE TABLE reward_claims (
  claim_date  TEXT PRIMARY KEY,
  cycle_day   INTEGER NOT NULL CHECK (cycle_day BETWEEN 1 AND 7),
  coins       INTEGER NOT NULL CHECK (coins >= 0),
  hints       INTEGER NOT NULL CHECK (hints >= 0),
  claimed_at  TEXT NOT NULL
);

CREATE TABLE coin_transactions (
  id               INTEGER PRIMARY KEY,
  idempotency_key  TEXT NOT NULL UNIQUE,
  amount           INTEGER NOT NULL CHECK (amount <> 0),
  balance_after    INTEGER NOT NULL CHECK (balance_after >= 0),
  reason           TEXT NOT NULL,
  created_at       TEXT NOT NULL
);

CREATE TABLE hint_transactions (
  id               INTEGER PRIMARY KEY,
  idempotency_key  TEXT NOT NULL UNIQUE,
  credits_delta    INTEGER NOT NULL,
  coins_spent      INTEGER NOT NULL DEFAULT 0 CHECK (coins_spent >= 0),
  hint_type        TEXT CHECK (hint_type IN ('revealLetter','revealWord','checkWord')),
  session_key      TEXT,
  created_at       TEXT NOT NULL
);

CREATE TABLE daily_streaks (
  kind       TEXT PRIMARY KEY CHECK (kind IN ('play','reward')),
  current    INTEGER NOT NULL DEFAULT 0 CHECK (current >= 0),
  best       INTEGER NOT NULL DEFAULT 0 CHECK (best >= 0),
  last_date  TEXT
);

CREATE TABLE achievements (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  target        INTEGER NOT NULL CHECK (target > 0),
  reward_coins  INTEGER NOT NULL DEFAULT 0 CHECK (reward_coins >= 0)
);

CREATE TABLE player_achievements (
  achievement_id  TEXT PRIMARY KEY REFERENCES achievements(id),
  progress        INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0),
  unlocked_at     TEXT
);

CREATE TABLE app_settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);

INSERT INTO player_profile (id, created_at) VALUES (1, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
INSERT INTO daily_streaks (kind) VALUES ('play'), ('reward');
`;
