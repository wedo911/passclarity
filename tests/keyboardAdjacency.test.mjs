import test from "node:test";
import assert from "node:assert/strict";
import { findKeyboardWalks } from "../js/keyboardAdjacency.mjs";

test("detects a straight horizontal row walk", () => {
  const walks = findKeyboardWalks("qwerty");
  assert.equal(walks.length, 1);
  assert.equal(walks[0].match, "qwerty");
});

test("detects a diagonal down walk (1qaz style)", () => {
  const walks = findKeyboardWalks("1qaz");
  assert.equal(walks.length, 1);
  assert.equal(walks[0].match, "1qaz");
});

test("does not flag random non-adjacent characters", () => {
  const walks = findKeyboardWalks("kx9m");
  assert.equal(walks.length, 0);
});

test("does not flag runs shorter than minLength", () => {
  const walks = findKeyboardWalks("qwe", 4);
  assert.equal(walks.length, 0);
});

test("finds a walk embedded inside a longer password", () => {
  const walks = findKeyboardWalks("myAsdfghAccount99");
  assert.ok(walks.some((w) => w.match.toLowerCase() === "asdfgh"));
});

test("is case-insensitive", () => {
  const walks = findKeyboardWalks("QWERTY");
  assert.equal(walks.length, 1);
});
