import test from "node:test";
import assert from "node:assert/strict";
import { isCubesMessage, resolveCubesRoll } from "../src/cubes.js";

test("cube command aliases are recognized", () => {
  for (const command of ["кубы", "кубики", "cubes", "/cubes"]) assert.equal(isCubesMessage(command), true);
  assert.equal(isCubesMessage("магазин"), false);
});

test("three dice with a total of 13 or more win and award 300-400 points", () => {
  assert.deepEqual(resolveCubesRoll([6, 4, 3], 350), {
    dice: [6, 4, 3], total: 13, won: true, reward: 350,
  });
});

test("a losing roll awards no points and never reduces the balance", () => {
  assert.deepEqual(resolveCubesRoll([2, 3, 4], 350), {
    dice: [2, 3, 4], total: 9, won: false, reward: 0,
  });
});

test("cube resolver validates dice and winning reward", () => {
  assert.throws(() => resolveCubesRoll([1, 2], 200), TypeError);
  assert.throws(() => resolveCubesRoll([1, 2, 8], 200), TypeError);
  assert.throws(() => resolveCubesRoll([6, 6, 6], 401), RangeError);
  assert.throws(() => resolveCubesRoll([6, 6, 6], 299), RangeError);
});
