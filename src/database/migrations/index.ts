import { SCHEMA_V1 } from '../schema/v1';
import { inTransaction, type Database } from '../transaction';

/** Append only. Index + 1 is the schema version stored in PRAGMA user_version. */
export const MIGRATIONS: readonly string[] = [SCHEMA_V1];

export async function migrate(db: Database, migrations: readonly string[] = MIGRATIONS): Promise<number> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const from = row?.user_version ?? 0;
  if (from > migrations.length) throw new Error(`Database version ${from} is newer than this app`);
  for (let version = from; version < migrations.length; version++) {
    // Schema change and version bump commit together, so an interrupted upgrade reruns cleanly.
    await inTransaction(db, async () => {
      await db.execAsync(migrations[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
  return migrations.length;
}
