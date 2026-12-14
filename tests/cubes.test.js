import test from "node:test";
import assert from "node:assert/strict";
import { CUBES_COST, isCubesMessage, resolveCubesRoll } from "../src/cubes.js";

test("cube game costs exactly 50 points per roll", () => {
  assert.equal(CUBES_COST, 50);
});

test("cube command aliases are recognized", () => {
  for (const command of ["кубы", "кубики", "cubes", "/cubes"]) assert.equal(isCubesMessage(command), true);
  assert.equal(isCubesMessage("магазин"), false);
});

test("three dice with a total of 13 or more win and award 200-300 points", () => {
  assert.deepEqual(resolveCubesRoll([6, 4, 3], 250), {
    dice: [6, 4, 3], total: 13, naturalWin: true, luckTriggered: false, luckBlocked: false, won: true, reward: 250,
  });
});

test("a losing roll awards no points and never reduces the balance", () => {
  assert.deepEqual(resolveCubesRoll([2, 3, 4], 250), {
    dice: [2, 3, 4], total: 9, naturalWin: false, luckTriggered: false, luckBlocked: false, won: false, reward: 0,
  });
});

test("cube resolver validates dice and winning reward", () => {
  assert.throws(() => resolveCubesRoll([1, 2], 200), TypeError);
  assert.throws(() => resolveCubesRoll([1, 2, 8], 200), TypeError);
  assert.throws(() => resolveCubesRoll([6, 6, 6], 301), RangeError);
  assert.throws(() => resolveCubesRoll([6, 6, 6], 199), RangeError);
});

test("positive luck can turn a losing roll into a win", () => {
  const result = resolveCubesRoll([1,1,1],250,0.20,0);
  assert.equal(result.naturalWin,false);
  assert.equal(result.luckTriggered,true);
  assert.equal(result.won,true);
  assert.equal(result.reward,250);
});

test("negative luck can block a naturally winning roll", () => {
  const result = resolveCubesRoll([6,6,6],250,-0.20,0);
  assert.equal(result.naturalWin,true);
  assert.equal(result.luckBlocked,true);
  assert.equal(result.won,false);
  assert.equal(result.reward,0);
});
