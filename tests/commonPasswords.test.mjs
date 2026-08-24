import test from "node:test";
import assert from "node:assert/strict";
import { COMMON_PASSWORDS } from "../js/commonPasswords.mjs";

test("COMMON_PASSWORDS has no duplicate entries", () => {
  const seen = new Map();
  for (const [i, pw] of COMMON_PASSWORDS.entries()) {
    if (seen.has(pw)) {
      assert.fail(`duplicate entry "${pw}" at indices ${seen.get(pw)} and ${i}`);
    }
    seen.set(pw, i);
  }
});

test("COMMON_PASSWORDS entries are all lowercase (matching is case-insensitive by design)", () => {
  for (const pw of COMMON_PASSWORDS) {
    assert.equal(pw, pw.toLowerCase(), `"${pw}" should be stored lowercase`);
  }
});

test("COMMON_PASSWORDS has a reasonable size", () => {
  assert.ok(COMMON_PASSWORDS.length >= 100, "expected a substantial curated list");
});
