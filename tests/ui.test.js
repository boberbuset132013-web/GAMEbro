import test from "node:test";
import assert from "node:assert/strict";
import { MAIN_MENU_ACTIONS, mainMenuKeyboard } from "../src/ui.js";

test("main menu contains only navigation sections", () => {
  const labels = MAIN_MENU_ACTIONS.map(([label]) => label);
  assert.deepEqual(labels, [
    "👤 Профиль",
    "🛒 Магазин",
    "🎒 Инвентарь",
    "🏆 Достижения",
    "📊 Топ игроков",
    "❔ Помощь",
  ]);
  assert.equal(labels.some((label) => /работ|дуэл/i.test(label)), false);
});

test("main menu creates valid Telegram callback payloads for the owner", () => {
  const markup = mainMenuKeyboard(123456789);
  const rows = markup.reply_markup.inline_keyboard;
  const buttons = rows.flat();
  assert.equal(buttons.length, 6);
  assert.deepEqual(rows.map((row) => row.length), [2, 2, 2]);
  for (const button of buttons) {
    assert.ok(button.callback_data.startsWith("gm:123456789:"));
    assert.ok(button.callback_data.length <= 64);
  }
  assert.equal(buttons.some((button) => /work|duel/i.test(button.callback_data)), false);
});

test("main menu rejects missing or malformed Telegram user IDs", () => {
  assert.throws(() => mainMenuKeyboard(undefined), TypeError);
  assert.throws(() => mainMenuKeyboard("12:34"), TypeError);
});
