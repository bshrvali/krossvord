import { AZ_ALPHABET, toGridLetter, toLowerAz, toUpperAz } from '../src/utils/azerbaijani';
import { addDays, bakuDateKey, daysBetween, msUntilNextBakuMidnight } from '../src/utils/bakuDate';

describe('Azerbaijani case rules', () => {
  it('keeps dotted and dotless i apart', () => {
    expect(toUpperAz('iı')).toBe('İI');
    expect(toLowerAz('İI')).toBe('iı');
  });
  it('round-trips the whole 32-letter alphabet', () => {
    const upper = AZ_ALPHABET.join('');
    expect(AZ_ALPHABET).toHaveLength(32);
    expect(toUpperAz(toLowerAz(upper))).toBe(upper);
  });
  it('repairs decomposed and look-alike input', () => {
    expect(toUpperAz('İ')).toBe('İ');
    expect(toLowerAz('i̇')).toBe('i');
    expect(toGridLetter('ә')).toBe('Ə');
    expect(toGridLetter('ǝ')).toBe('Ə');
  });
  it('rejects non-letters', () => {
    for (const bad of ['W', '1', ' ', '', 'AB']) expect(toGridLetter(bad)).toBeNull();
  });
});

describe('Baku calendar', () => {
  it('rolls over at 20:00 UTC', () => {
    expect(bakuDateKey(new Date('2026-12-08T19:59:59Z'))).toBe('2026-12-08');
    expect(bakuDateKey(new Date('2026-12-08T20:00:00Z'))).toBe('2026-12-09');
  });
  it('counts across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
    expect(() => daysBetween('2026-02-30', '2026-03-01')).toThrow();
  });
  it('counts down to midnight', () => {
    expect(msUntilNextBakuMidnight(new Date('2026-12-08T19:00:00Z'))).toBe(3600000);
  });
});
