import test from "node:test";
import assert from "node:assert/strict";
import { MINE_LOOT, PICKAXES, isMineMessage } from "../src/mining.js";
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
