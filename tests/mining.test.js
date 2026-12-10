import test from "node:test";
import assert from "node:assert/strict";
import { MINE_LOOT, PICKAXES, isMineMessage, randomOtherDiamondCell, lootValue, claimMineCallbackAnswer } from "../src/mining.js";
import { CHAT_AI_MODELS, buildGamebroSystemPrompt } from "../src/ai.js";

test("mine has exactly 100 unique loot types split across three locations", () => {
  assert.equal(MINE_LOOT.length, 100);
  assert.equal(new Set(MINE_LOOT.map((item) => item.id)).size, 100);
  assert.deepEqual(
    [0, 1, 2].map((region) => MINE_LOOT.filter((item) => item.region === region).length),
    [34, 33, 33],
  );
});

test("mine has 15 pickaxe tiers with increasing costs and power", () => {
  assert.equal(PICKAXES.length, 15);
  for (let i = 1; i < PICKAXES.length; i += 1) {
    assert.ok(PICKAXES[i].cost > PICKAXES[i - 1].cost);
    assert.ok(PICKAXES[i].power > PICKAXES[i - 1].power);
  }
});

test("mine command recognizes Russian and English entry points only", () => {
  assert.equal(isMineMessage("шахта"), true);
  assert.equal(isMineMessage("/mine"), true);
  assert.equal(isMineMessage("mining"), true);
  assert.equal(isMineMessage("работать"), false);
});

test("AI system prompt does not address the account as creator", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], {
    username: "Spamton_BigShot_hahaha",
    displayName: "Player",
  });
  assert.doesNotMatch(prompt, /Текущий собеседник — создатель/i);
  assert.match(prompt, /Не называй собеседника создателем/i);
});

test("each mine callback is acknowledged at most once", () => {
  const callback = { id: "callback-1" };
  assert.equal(claimMineCallbackAnswer(callback), true);
  assert.equal(callback._gamebroCallbackAnswered, true);
  assert.equal(callback.__mineCallbackAnswered, true);
  assert.equal(claimMineCallbackAnswer(callback), false);
  assert.equal(claimMineCallbackAnswer({ id: "callback-2" }), true);
});

test("the diamond always moves to a different cell after a successful hit", () => {
  for (let previous = 0; previous < 5; previous += 1) {
    for (const sample of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
      const next = randomOtherDiamondCell(previous, () => sample);
      assert.ok(next >= 0 && next < 5);
      assert.notEqual(next, previous);
    }
  }
});

test("each mined item sells for three additional points per unit", () => {
  assert.equal(lootValue({ stone: 1 }), 8);
  assert.equal(lootValue({ pyrite: 1 }), 111);
  assert.equal(lootValue({ basalt: 1 }), 1006);
  assert.equal(lootValue({ stone: 3 }), 24);
});
