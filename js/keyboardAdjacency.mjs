/**
 * Approximate US-QWERTY key coordinates, used to detect "keyboard walk"
 * passwords (e.g. "1qaz2wsx", "asdfgh") -- one of the first pattern
 * classes real password crackers check, and one a plain
 * length/charset-based strength meter completely misses.
 *
 * Coordinates approximate real physical key stagger (each row shifted
 * right relative to the one above), so both straight-down walks
 * ("1qaz") and same-row walks ("qwerty") are detected via simple
 * Euclidean distance.
 */
const ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
const ROW_OFFSETS = [0, 0.3, 0.5, 0.9];

const COORDS = new Map();
ROWS.forEach((row, r) => {
  [...row].forEach((ch, c) => {
    COORDS.set(ch, { x: c + ROW_OFFSETS[r], y: r });
  });
});

function isAdjacent(a, b) {
  const pa = COORDS.get(a);
  const pb = COORDS.get(b);
  if (!pa || !pb) return false;
  const dx = pa.x - pb.x;
  const dy = pa.y - pb.y;
  return Math.sqrt(dx * dx + dy * dy) <= 1.15;
}

/**
 * Find runs of `minLength` or more consecutive characters that each sit
 * next to the previous one on a physical keyboard.
 * @param {string} text
 * @param {number} minLength
 * @returns {Array<{start: number, end: number, match: string}>}
 */
export function findKeyboardWalks(text, minLength = 4) {
  const lower = text.toLowerCase();
  const walks = [];
  let runStart = 0;

  for (let i = 1; i <= lower.length; i++) {
    const continues = i < lower.length && isAdjacent(lower[i - 1], lower[i]);
    if (!continues) {
      const runLength = i - runStart;
      if (runLength >= minLength) {
        walks.push({ start: runStart, end: i, match: text.slice(runStart, i) });
      }
      runStart = i;
    }
  }
  return walks;
}
