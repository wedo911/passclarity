/**
 * Explainable password-weakness analyzer.
 *
 * Deliberately does NOT produce a fake "time to crack" estimate -- that
 * number depends entirely on assumptions (attacker hardware, hash
 * algorithm, salting) this tool has no way to know, and stating one with
 * false precision would be more misleading than helpful. Instead it names
 * the *specific* guessable pattern found, the same categories a real
 * password-cracking tool tries first, before it ever falls back to brute
 * force. A password with none of these patterns and reasonable length is
 * the strongest signal this tool can honestly give.
 */

import { COMMON_PASSWORDS } from "./commonPasswords.mjs";
import { findKeyboardWalks } from "./keyboardAdjacency.mjs";

export const Severity = Object.freeze({ LOW: 5, MEDIUM: 12, HIGH: 25, CRITICAL: 55 });

const SEVERITY_NAME = Object.fromEntries(
  Object.entries(Severity).map(([name, value]) => [value, name.toLowerCase()])
);

const COMMON_SET = new Set(COMMON_PASSWORDS);

const LEET_MAP = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i" };

function deleet(str) {
  return [...str.toLowerCase()].map((c) => LEET_MAP[c] || c).join("");
}

function isSequential(a, b, direction) {
  return b.charCodeAt(0) - a.charCodeAt(0) === direction;
}

function findSequentialRuns(text, minLength = 4) {
  const runs = [];
  let start = 0;
  let direction = 0;

  for (let i = 1; i <= text.length; i++) {
    const d = i < text.length ? text.charCodeAt(i) - text.charCodeAt(i - 1) : NaN;
    const sameDirection = (d === 1 || d === -1) && (direction === 0 || d === direction);
    if (i < text.length && sameDirection) {
      direction = d;
      continue;
    }
    const runLength = i - start;
    if (runLength >= minLength) runs.push({ start, end: i, match: text.slice(start, i) });
    start = i;
    direction = 0;
  }
  return runs;
}

function findRepeatedRuns(text, minLength = 4) {
  const runs = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i < text.length && text[i] === text[start]) continue;
    const runLength = i - start;
    if (runLength >= minLength) runs.push({ start, end: i, match: text.slice(start, i) });
    start = i;
  }
  return runs;
}

function charsetSize(text) {
  let size = 0;
  if (/[a-z]/.test(text)) size += 26;
  if (/[A-Z]/.test(text)) size += 26;
  if (/[0-9]/.test(text)) size += 10;
  if (/[^a-zA-Z0-9]/.test(text)) size += 32;
  return size || 1;
}

function score(findings) {
  const byCategory = new Map();
  for (const f of findings) {
    if (!byCategory.has(f.category)) byCategory.set(f.category, []);
    byCategory.get(f.category).push(f.severity);
  }
  let total = 0;
  for (const severities of byCategory.values()) {
    const sorted = [...severities].sort((a, b) => b - a);
    sorted.forEach((w, i) => {
      total += w * 0.6 ** i;
    });
  }
  return Math.min(100, Math.round(total));
}

function verdictFor(weaknessScore) {
  if (weaknessScore >= 60) return "very_weak";
  if (weaknessScore >= 35) return "weak";
  if (weaknessScore >= 15) return "fair";
  return "strong";
}

/**
 * @param {string} password
 * @returns {{
 *   weaknessScore: number,
 *   verdict: "very_weak"|"weak"|"fair"|"strong",
 *   findings: Array<{category: string, severity: number, severityName: string, description: string, match: string}>,
 *   length: number,
 *   rawEntropyBits: number,
 * }}
 */
export function analyzePassword(password) {
  if (typeof password !== "string") {
    throw new TypeError(`analyzePassword() expects a string, got ${typeof password}`);
  }

  const findings = [];
  const lower = password.toLowerCase();
  const deleeted = deleet(password);

  if (password.length > 0) {
    if (COMMON_SET.has(lower)) {
      findings.push({
        category: "common_password",
        severity: Severity.CRITICAL,
        description: "This is one of the most commonly used passwords -- it's likely in the first few thousand guesses any cracking tool tries.",
        match: password,
      });
    } else if (COMMON_SET.has(deleeted) && deleeted !== lower) {
      findings.push({
        category: "common_password",
        severity: Severity.CRITICAL,
        description: `Swapping common substitutions (0→o, 1→i, @→a, etc.) reveals a very common password ("${deleeted}") underneath. Cracking tools try these substitutions automatically.`,
        match: password,
      });
    }
  }

  for (const walk of findKeyboardWalks(password)) {
    findings.push({
      category: "keyboard_walk",
      severity: Severity.HIGH,
      description: `"${walk.match}" is a run of physically adjacent keys on a keyboard -- a pattern people type without thinking, and one crackers check early.`,
      match: walk.match,
    });
  }

  for (const run of findSequentialRuns(password)) {
    findings.push({
      category: "sequential_chars",
      severity: Severity.HIGH,
      description: `"${run.match}" is a simple ascending/descending sequence.`,
      match: run.match,
    });
  }

  for (const run of findRepeatedRuns(password)) {
    findings.push({
      category: "repeated_chars",
      severity: Severity.MEDIUM,
      description: `"${run.match}" repeats the same character -- this adds far less unpredictability than it looks like.`,
      match: run.match,
    });
  }

  const wordSuffixMatch = password.match(/^([A-Za-z]{4,})(\d{1,4})([!@#$%^&*]?)$/);
  if (wordSuffixMatch) {
    const wordPart = wordSuffixMatch[1].toLowerCase();
    const wordPartDeleeted = deleet(wordSuffixMatch[1]);
    if (COMMON_SET.has(wordPart) || COMMON_SET.has(wordPartDeleeted)) {
      findings.push({
        category: "word_plus_suffix",
        severity: Severity.MEDIUM,
        description: `"${wordSuffixMatch[1]}" plus a few digits at the end is an extremely common structure -- crackers try common words with "1", "123", years, and "!" appended before almost anything else.`,
        match: password,
      });
    }
  }

  const yearMatch = password.match(/(19|20)\d{2}/);
  if (yearMatch) {
    findings.push({
      category: "year_pattern",
      severity: Severity.LOW,
      description: `Contains what looks like a year ("${yearMatch[0]}") -- birth years and the current year are among the first numbers crackers try.`,
      match: yearMatch[0],
    });
  }

  if (password.length > 0 && password.length < 10) {
    findings.push({
      category: "short_length",
      severity: password.length < 8 ? Severity.HIGH : Severity.MEDIUM,
      description: `At ${password.length} characters, this is short enough that a fast offline attack can brute-force it even without finding any pattern.`,
      match: password,
    });
  }

  const classesUsed = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((re) => re.test(password)).length;
  if (password.length > 0 && classesUsed === 1) {
    findings.push({
      category: "single_char_class",
      severity: Severity.MEDIUM,
      description: "Uses only one type of character (e.g. only lowercase letters), which shrinks the search space a cracker has to try.",
      match: password,
    });
  }

  for (const f of findings) f.severityName = SEVERITY_NAME[f.severity];

  const weaknessScore = score(findings);

  return {
    weaknessScore,
    verdict: verdictFor(weaknessScore),
    findings,
    length: password.length,
    rawEntropyBits: password.length === 0 ? 0 : Math.round(password.length * Math.log2(charsetSize(password)) * 10) / 10,
  };
}
