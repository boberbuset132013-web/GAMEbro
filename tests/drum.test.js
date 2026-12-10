import test from "node:test";
import assert from "node:assert/strict";
import {
  DRUM_COOLDOWN_SECONDS, DRUM_MAX_STAKE, DRUM_MIN_STAKE, DRUM_OUTCOMES,
  DRUM_TOTAL_WEIGHT, isDrumMessage, resolveDrumRoll, validateDrumStake,
} from "../src/drum.js";

test("drum command accepts the base command and an optional stake", () => {
  assert.equal(isDrumMessage("барабан"), true);
  assert.equal(isDrumMessage("барабан 500"), true);
  assert.equal(isDrumMessage("drum 1000"), true);
  assert.equal(isDrumMessage("рулетка"), false);
});

test("drum stakes are whole numbers from 200 through 1000", () => {
  assert.equal(validateDrumStake(DRUM_MIN_STAKE), true);
  assert.equal(validateDrumStake(DRUM_MAX_STAKE), true);
  assert.equal(validateDrumStake(550), true);
  assert.equal(validateDrumStake(199), false);
  assert.equal(validateDrumStake(1001), false);
  assert.equal(validateDrumStake(200.5), false);
});

test("drum outcomes use weighted rarity and preserve the configured 70% gross return", () => {
  assert.equal(DRUM_TOTAL_WEIGHT, 100000);
  assert.equal(DRUM_OUTCOMES[0].multiplier, 0);
  assert.equal(DRUM_OUTCOMES[0].weight, 75000);
  const expectedGrossReturn = DRUM_OUTCOMES.reduce(
    (sum, outcome) => sum + outcome.multiplier * outcome.weight,
    0,
  ) / DRUM_TOTAL_WEIGHT;
  assert.equal(expectedGrossReturn, 0.7);
  for (let index = 2; index < DRUM_OUTCOMES.length; index += 1) {
    assert.ok(DRUM_OUTCOMES[index - 1].weight > DRUM_OUTCOMES[index].weight);
  }
});

test("drum roll resolves the loss and multiplier boundaries", () => {
  assert.equal(resolveDrumRoll(0).multiplier, 0);
  assert.equal(resolveDrumRoll(0.74999).multiplier, 0);
  assert.equal(resolveDrumRoll(0.75002).multiplier, 2);
  assert.equal(resolveDrumRoll(0.90001).multiplier, 3);
  assert.equal(resolveDrumRoll(0.99999).multiplier, 12);
  assert.throws(() => resolveDrumRoll(1), RangeError);
  assert.throws(() => resolveDrumRoll(-0.1), RangeError);
});

test("drum cooldown is short and explicit", () => {
  assert.equal(DRUM_COOLDOWN_SECONDS, 30);
});
