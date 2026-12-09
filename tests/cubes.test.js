import test from "node:test";
import assert from "node:assert/strict";
import { CUBES_COST, CUBES_BASE_WIN_PROBABILITY, CUBES_LUCK_EXTRA_CHANCE, isCubesMessage, resolveCubesRoll } from "../src/cubes.js";

test("cube game costs exactly 50 points per roll", () => {
  assert.equal(CUBES_COST, 50);
});

test("cube command aliases are recognized", () => {
  for (const command of ["кубы", "кубики", "cubes", "/cubes"]) assert.equal(isCubesMessage(command), true);
  assert.equal(isCubesMessage("магазин"), false);
});

test("three dice with a total of 13 or more win and award 200-300 points", () => {
  assert.deepEqual(resolveCubesRoll([6, 4, 3], 250), {
    dice: [6, 4, 3], total: 13, won: true, reward: 250,
  });
});

test("a losing roll awards no points and never reduces the balance", () => {
  assert.deepEqual(resolveCubesRoll([2, 3, 4], 250), {
    dice: [2, 3, 4], total: 9, won: false, reward: 0,
  });
});

test("cube resolver validates dice and winning reward", () => {
  assert.throws(() => resolveCubesRoll([1, 2], 200), TypeError);
  assert.throws(() => resolveCubesRoll([1, 2, 8], 200), TypeError);
  assert.throws(() => resolveCubesRoll([6, 6, 6], 301), RangeError);
  assert.throws(() => resolveCubesRoll([6, 6, 6], 199), RangeError);
});


test("luck tea increases the cube win probability by 15 percent relative", () => {\n  assert.equal(CUBES_BASE_WIN_PROBABILITY, 56 / 216);\n  assert.ok(Math.abs((CUBES_BASE_WIN_PROBABILITY + (1 - CUBES_BASE_WIN_PROBABILITY) * CUBES_LUCK_EXTRA_CHANCE) / CUBES_BASE_WIN_PROBABILITY - 1.15) < 1e-12);\n  assert.equal(resolveCubesRoll([6, 6, 6], 250, true, 0).won, true);\n  assert.equal(resolveCubesRoll([6, 6, 6], 250, true, 0).luckWin, undefined);\n  assert.equal(resolveCubesRoll([6, 6, 6], 250, true, 0.99).won, true);\n  assert.equal(resolveCubesRoll([1, 1, 1], 250, true, 0).won, true);\n  assert.equal(resolveCubesRoll([1, 1, 1], 250, true, 0.99).won, false);\n});\n