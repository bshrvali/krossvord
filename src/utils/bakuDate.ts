/**
 * Calendar dates in Asia/Baku. Azerbaijan has used a fixed UTC+4 with no daylight
 * saving since 2016, so this does not depend on Hermes Intl time-zone support.
 */
export type DateKey = string; // 'YYYY-MM-DD'

const OFFSET_MS = 4 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function bakuDateKey(now: Date = new Date()): DateKey {
  return new Date(now.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

function dayNumber(key: DateKey): number {
  const ms = Date.parse(`${key}T00:00:00Z`);
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== key) {
    throw new Error(`Invalid date key: ${key}`);
  }
  return ms / DAY_MS;
}

export function daysBetween(from: DateKey, to: DateKey): number {
  return dayNumber(to) - dayNumber(from);
}

export function addDays(key: DateKey, days: number): DateKey {
  return new Date((dayNumber(key) + days) * DAY_MS).toISOString().slice(0, 10);
}

export function msUntilNextBakuMidnight(now: Date = new Date()): number {
  return DAY_MS - ((now.getTime() + OFFSET_MS) % DAY_MS);
}
