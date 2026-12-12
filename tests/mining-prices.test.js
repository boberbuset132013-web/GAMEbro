import test from "node:test";
import assert from "node:assert/strict";
import { MINE_LOOT, lootValue } from "../src/mining.js";

test("every mined ore receives an additional 35 points per unit", () => {
  for (const item of MINE_LOOT) {
    const expected = item.value * [1, 3, 10][item.region] + 41;
    assert.equal(lootValue({ [item.id]: 1 }), expected, item.id);
    assert.equal(lootValue({ [item.id]: 3 }), expected * 3, item.id + " quantity");
  }
});

test("ore price bonus is applied per item without changing region multipliers", () => {
  const item = MINE_LOOT.find((entry) => entry.region === 2);
  assert.ok(item);
  assert.equal(lootValue({ [item.id]: 2 }), (item.value * 10 + 41) * 2);
});
