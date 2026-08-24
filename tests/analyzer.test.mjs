import test from "node:test";
import assert from "node:assert/strict";
import { analyzePassword } from "../js/analyzer.mjs";

test("flags an exact common password as very_weak", () => {
  const result = analyzePassword("password123");
  assert.equal(result.verdict, "very_weak");
  assert.ok(result.findings.some((f) => f.category === "common_password"));
});

test("flags a leetspeak variant of a common password", () => {
  const result = analyzePassword("P@ssw0rd");
  assert.ok(result.findings.some((f) => f.category === "common_password"));
});

test("flags a keyboard walk", () => {
  const result = analyzePassword("qwertyuiop99");
  assert.ok(result.findings.some((f) => f.category === "keyboard_walk"));
});

test("flags sequential characters", () => {
  const result = analyzePassword("xk4bcdef9L");
  assert.ok(result.findings.some((f) => f.category === "sequential_chars"));
});

test("flags repeated characters", () => {
  const result = analyzePassword("xk4aaaa9L");
  assert.ok(result.findings.some((f) => f.category === "repeated_chars"));
});

test("flags a common word plus a numeric suffix", () => {
  const result = analyzePassword("dragon2024");
  assert.ok(result.findings.some((f) => f.category === "word_plus_suffix"));
});

test("flags an embedded year", () => {
  const result = analyzePassword("xk4Zq2024!p");
  assert.ok(result.findings.some((f) => f.category === "year_pattern"));
});

test("flags short length", () => {
  const result = analyzePassword("Xk4!p");
  assert.ok(result.findings.some((f) => f.category === "short_length"));
});

test("flags single character class", () => {
  const result = analyzePassword("thisislowercaseonly");
  assert.ok(result.findings.some((f) => f.category === "single_char_class"));
});

test("a long random-looking multi-class password with no known pattern scores as strong", () => {
  const result = analyzePassword("xK4!pQz9$wLm2#Rt");
  assert.equal(result.verdict, "strong");
  assert.equal(result.findings.length, 0);
});

test("rawEntropyBits scales with length and charset", () => {
  const short = analyzePassword("abcdef");
  const long = analyzePassword("abcdefghijklmnop");
  assert.ok(long.rawEntropyBits > short.rawEntropyBits);
});

test("analyzePassword rejects non-string input", () => {
  assert.throws(() => analyzePassword(12345), TypeError);
});

test("handles empty string without throwing", () => {
  const result = analyzePassword("");
  assert.equal(result.length, 0);
  assert.equal(result.findings.length, 0);
});

test("weaknessScore never exceeds 100", () => {
  const result = analyzePassword("password123password123qwerty1111111aaaa2024");
  assert.ok(result.weaknessScore <= 100);
});
