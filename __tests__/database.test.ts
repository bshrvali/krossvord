// Runs the real schema on Node's built-in SQLite (not on a device).
import { migrate, MIGRATIONS } from '../src/database/migrations';
import { inTransaction } from '../src/database/transaction';

const { DatabaseSync } = (process as any).getBuiltinModule('node:sqlite');

function open() {
  const raw = new DatabaseSync(':memory:');
  return {
    raw,
    execAsync: async (sql: string) => void raw.exec(sql),
    getFirstAsync: async <T>(sql: string) => (raw.prepare(sql).get() ?? null) as T | null,
  };
}
const version = (db: ReturnType<typeof open>) => db.raw.prepare('PRAGMA user_version').get().user_version;

it('migrates once and is safe to run again', async () => {
  const db = open();
  await migrate(db);
  await migrate(db);
  expect(version(db)).toBe(MIGRATIONS.length);
  expect(db.raw.prepare('SELECT COUNT(*) n FROM player_profile').get().n).toBe(1);
});

it('rolls back a failing migration completely', async () => {
  const db = open();
  await migrate(db);
  await expect(migrate(db, [...MIGRATIONS, 'CREATE TABLE half (x); NOT SQL;'])).rejects.toThrow();
  expect(version(db)).toBe(MIGRATIONS.length);
  expect(db.raw.prepare("SELECT 1 FROM sqlite_master WHERE name='half'").get()).toBeUndefined();
});

it('enforces balance, duplicate-claim and foreign-key rules', async () => {
  const db = open();
  await migrate(db);
  const claim = "INSERT INTO reward_claims VALUES ('2026-12-09',1,10,0,'t')";
  db.raw.exec(claim);
  expect(() => db.raw.exec(claim)).toThrow(/UNIQUE/);
  expect(() => db.raw.exec('UPDATE player_profile SET coins = -1')).toThrow(/CHECK/);
  expect(() =>
    db.raw.exec("INSERT INTO puzzle_progress VALUES ('k','missing','practice',NULL,'{}',0,'t')"),
  ).toThrow(/FOREIGN KEY/);
});

it('serializes concurrent transactions', async () => {
  const db = open();
  await migrate(db);
  const add = () => inTransaction(db, () => db.execAsync('UPDATE player_profile SET coins = coins + 10'));
  await Promise.all([add(), add(), add()]);
  expect(db.raw.prepare('SELECT coins FROM player_profile').get().coins).toBe(30);
});
