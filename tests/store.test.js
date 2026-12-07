import test from "node:test";
import assert from "node:assert/strict";
import { SHOP_RANDOM_BOXES_ENABLED, isStoreMessage } from "../src/store.js";

test("the shop exposes fixed-price products only", () => {
  assert.equal(SHOP_RANDOM_BOXES_ENABLED, false);
});

test("store commands are recognized", () => {
  assert.equal(isStoreMessage("магазин"), true);
  assert.equal(isStoreMessage("инвентарь"), true);
  assert.equal(isStoreMessage("использовать предмет 3"), true);
  assert.equal(isStoreMessage("совершенно другая команда"), false);
});
