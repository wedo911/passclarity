/**
 * Pronounceable passphrase generator.
 *
 * Deliberately avoids a dictionary word list: a hand-curated word list is
 * an easy place to introduce a silent bug (a duplicate, in particular,
 * quietly lowers real entropy below the claimed figure without any test
 * catching it unless you know to check). Building syllables from small,
 * fixed consonant/vowel sets makes the exact search space -- and therefore
 * the exact entropy of what was generated -- something this code can state
 * with certainty rather than estimate.
 */

const CONSONANTS = "bdfghjklmnprstvz"; // 16
const VOWELS = "aeiou"; // 5
const DIGITS = "0123456789"; // 10
const SYMBOLS = "!@#$%&*?"; // 8

const SYLLABLE_SPACE = CONSONANTS.length * VOWELS.length * CONSONANTS.length; // C-V-C

/** Cryptographically-random integer in [0, max), unbiased via rejection sampling. */
function randomInt(max) {
  const range = Math.floor(0xffffffff / max) * max;
  const arr = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(arr);
    value = arr[0];
  } while (value >= range);
  return value % max;
}

function randomChar(charset) {
  return charset[randomInt(charset.length)];
}

function randomSyllable() {
  return randomChar(CONSONANTS) + randomChar(VOWELS) + randomChar(CONSONANTS);
}

/**
 * @param {{syllableCount?: number, separator?: string}} options
 * @returns {{passphrase: string, entropyBits: number}}
 */
export function generatePassphrase({ syllableCount = 4, separator = "-" } = {}) {
  if (syllableCount < 2) throw new RangeError("syllableCount must be at least 2");

  const syllables = Array.from({ length: syllableCount }, randomSyllable);
  const digit = randomChar(DIGITS);
  const symbol = randomChar(SYMBOLS);

  const body = syllables.join(separator);
  const capitalized = body[0].toUpperCase() + body.slice(1);
  const passphrase = `${capitalized}${separator}${digit}${symbol}`;

  const entropyBits =
    Math.round(
      (syllableCount * Math.log2(SYLLABLE_SPACE) + Math.log2(DIGITS.length) + Math.log2(SYMBOLS.length)) * 10
    ) / 10;

  return { passphrase, entropyBits };
}
