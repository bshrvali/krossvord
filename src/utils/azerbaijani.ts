/** Azerbaijani-aware text handling. Never use bare toUpperCase()/toLowerCase() on game text. */

export const AZ_ALPHABET = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'Ə', 'F', 'G', 'Ğ', 'H', 'X', 'I', 'İ', 'J', 'K',
  'Q', 'L', 'M', 'N', 'O', 'Ö', 'P', 'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'Y', 'Z',
] as const;

export type AzLetter = (typeof AZ_ALPHABET)[number];

const LETTERS: ReadonlySet<string> = new Set(AZ_ALPHABET);

/** Look-alike code points that some keyboards and copy-paste sources produce. */
const LOOKALIKES: Readonly<Record<string, string>> = {
  'Ә': 'Ə', // Cyrillic Ә -> Latin Ə
  'ә': 'ə', // Cyrillic ә -> Latin ə
  'ǝ': 'ə', // turned e ǝ -> schwa ə
};

function clean(text: string): string {
  return text
    .normalize('NFC')
    .replace(/i̇/g, 'i') // what 'İ'.toLowerCase() yields in non-Azeri locales
    .replace(/[Әәǝ]/g, (c) => LOOKALIKES[c] ?? c);
}

export function toUpperAz(text: string): string {
  // Dotted and dotless i are mapped first; every other letter is locale independent.
  return clean(text).replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
}

export function toLowerAz(text: string): string {
  return clean(text).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
}

export function isAzLetter(value: string): value is AzLetter {
  return LETTERS.has(value);
}

/** Converts raw input (soft or hardware keyboard) to one grid letter, or null. */
export function toGridLetter(input: string): AzLetter | null {
  const upper = toUpperAz(input);
  return isAzLetter(upper) ? upper : null;
}
