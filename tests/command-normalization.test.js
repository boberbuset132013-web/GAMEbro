import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCommand } from "../src/index.js";

test("normalizes Telegram slash commands addressed to the bot", () => {
  assert.equal(normalizeCommand("/shop@GAMEbroBot"), "магазин");
  assert.equal(normalizeCommand("/battlepass@GAMEbroBot"), "батл пасс");
});

test("normalizes plain-text commands with a bot mention", () => {
  assert.equal(normalizeCommand("магазин@GAMEbroBot"), "магазин");
  assert.equal(normalizeCommand("батл пасс@GAMEbroBot"), "батл пасс");
});

test("normalizes emoji-prefixed menu labels", () => {
  assert.equal(normalizeCommand("🎄 Батл пасс"), "батл пасс");
  assert.equal(normalizeCommand("🛒 Магазин"), "магазин");
});

test("keeps ordinary command aliases working", () => {
  assert.equal(normalizeCommand("shop"), "магазин");
  assert.equal(normalizeCommand("battlepass"), "батл пасс");
});
