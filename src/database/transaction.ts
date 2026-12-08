/** The part of expo-sqlite's SQLiteDatabase used here; lets tests run on real SQLite in Node. */
export interface Database {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string): Promise<T | null>;
}

const queues = new WeakMap<Database, Promise<unknown>>();

/**
 * Serialized transaction on the main connection. expo-sqlite's
 * withExclusiveTransactionAsync opens a new connection, where the per-connection
 * `foreign_keys` pragma is off. All writes must go through this function.
 * Do not nest calls: the inner one would wait for the outer one forever.
 */
export function inTransaction<T>(db: Database, task: () => Promise<T>): Promise<T> {
  const run = async () => {
    await db.execAsync('BEGIN IMMEDIATE');
    try {
      const result = await task();
      await db.execAsync('COMMIT');
      return result;
    } catch (error) {
      await db.execAsync('ROLLBACK');
      throw error;
    }
  };
  const next = (queues.get(db) ?? Promise.resolve()).then(run, run);
  queues.set(db, next);
  return next;
}
