import test from "node:test";
import assert from "node:assert/strict";
import { generatePassphrase } from "../js/generator.mjs";
import { analyzePassword } from "../js/analyzer.mjs";

test("generates a passphrase with the expected shape", () => {
  const { passphrase } = generatePassphrase({ syllableCount: 4 });
  // 4 syllables + digit + symbol, separated by "-": Xxx-xxx-xxx-xxx-D-S
  const parts = passphrase.split("-");
  assert.equal(parts.length, 5);
  assert.match(parts[4], /^[0-9][!@#$%&*?]$/);
});

test("first letter is capitalized", () => {
  const { passphrase } = generatePassphrase();
  assert.match(passphrase[0], /[A-Z]/);
});

test("entropy scales with syllable count", () => {
  const short = generatePassphrase({ syllableCount: 3 });
  const long = generatePassphrase({ syllableCount: 6 });
  assert.ok(long.entropyBits > short.entropyBits);
});

test("rejects fewer than 2 syllables", () => {
  assert.throws(() => generatePassphrase({ syllableCount: 1 }), RangeError);
});

test("generates different passphrases across calls (not deterministic)", () => {
  const results = new Set(Array.from({ length: 20 }, () => generatePassphrase().passphrase));
  assert.ok(results.size > 1, "expected randomness across repeated calls");
});

test("a generated passphrase never trips the weakness analyzer's known patterns", () => {
  for (let i = 0; i < 30; i++) {
    const { passphrase } = generatePassphrase();
    const result = analyzePassword(passphrase);
    assert.equal(
      result.findings.length,
      0,
      `generated passphrase "${passphrase}" unexpectedly matched: ${JSON.stringify(result.findings)}`
    );
  }
});

test("custom separator is respected", () => {
  const { passphrase } = generatePassphrase({ syllableCount: 3, separator: "_" });
  assert.ok(passphrase.includes("_"));
  assert.ok(!passphrase.includes("-"));
});
