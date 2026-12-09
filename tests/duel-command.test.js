import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCommand, TELEGRAM_BOT_COMMANDS } from "../src/index.js";

test("/duel is normalized to the Russian duel handler command", () => {
  assert.equal(normalizeCommand("/duel"), "дуэль");
});

test("/duel supports bot mentions", () => {
  assert.equal(normalizeCommand("/duel@GAMEbroBot"), "дуэль");
});

test("duel slash command is registered in Telegram command menu", () => {
  assert.ok(TELEGRAM_BOT_COMMANDS.some((item) => item.command === "duel"));
});
