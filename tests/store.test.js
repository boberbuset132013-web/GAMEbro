import test from "node:test";
import assert from "node:assert/strict";
import { rollLegacyBox } from "../src/store.js";

test("small and big gifts preserve their point reward ranges and weighted endpoints", () => {
  assert.deepEqual(rollLegacyBox("small_gift", () => 0), { points: 500, items: [] });
  assert.deepEqual(rollLegacyBox("small_gift", () => 0.999), { points: 0, items: ["clover"] });
  assert.deepEqual(rollLegacyBox("big_gift", () => 0), { points: 3800, items: [] });
  assert.deepEqual(rollLegacyBox("big_gift", () => 0.999), { points: 0, items: ["clover"] });
});

test("mystery, iron and drinks boxes return three items from their exact pools", () => {
  assert.deepEqual(rollLegacyBox("mystery_box", () => 0).items, ["pills_jar", "pills_jar", "pills_jar"]);
  assert.deepEqual(rollLegacyBox("iron_box", () => 0).items, ["laptop", "laptop", "laptop"]);
  assert.deepEqual(rollLegacyBox("drinks_box", () => 0).items, ["tea", "tea", "tea"]);
});

test("Dimentor food set uses the weighted pool and returns three dishes", () => {
  assert.deepEqual(rollLegacyBox("dimentor_food_set", () => 0).items, [
    "dimentor_burger", "dimentor_burger", "dimentor_burger",
  ]);
  assert.equal(rollLegacyBox("unknown_box"), null);
});
