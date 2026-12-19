import test from "node:test";
import assert from "node:assert/strict";
import { MAIN_MENU_ACTIONS, mainMenuKeyboard, groupStartCommandsText, normalizeLegacyCallbackData, chatAICallbackData, parseChatAICallback } from "../src/ui.js";

test("main menu includes the battle pass navigation section", () => {
  const labels = MAIN_MENU_ACTIONS.map(([label]) => label);
  assert.deepEqual(labels, ["👤 Профиль", "🛒 Магазин", "🎒 Инвентарь", "🏆 Достижения", "🎄 Батл пасс", "📊 Топ игроков", "❔ Команды"]);
  assert.equal(labels.some((label) => /работ|промокод/i.test(label)), false);
});

test("main menu creates seven owner-scoped Telegram callback payloads", () => {
  const rows = mainMenuKeyboard(123456789).reply_markup.inline_keyboard;
  const buttons = rows.flat();
  assert.equal(buttons.length, 7);
  assert.deepEqual(rows.map((row) => row.length), [2, 2, 2, 1]);
  assert.deepEqual(buttons.map((button) => button.callback_data), [
    "gm:123456789:profile", "gm:123456789:shop", "gm:123456789:inventory",
    "gm:123456789:achievements", "gm:123456789:pass", "gm:123456789:top", "gm:123456789:help",
  ]);
  for (const button of buttons) assert.ok(button.callback_data.length <= 64);
});

test("main menu rejects missing or malformed Telegram user IDs", () => {
  assert.throws(() => mainMenuKeyboard(undefined), TypeError);
  assert.throws(() => mainMenuKeyboard("12:34"), TypeError);
});

test("legacy menu callbacks are converted to the current callback format", () => {
  assert.equal(normalizeLegacyCallbackData("menu_shop_123"), "gb:page:123:shop");
  assert.equal(normalizeLegacyCallbackData("menu_limits_123"), "gb:page:123:shop");
  assert.equal(normalizeLegacyCallbackData("menu_perks_123"), "gb:page:123:perks");
  assert.equal(normalizeLegacyCallbackData("menu_ach_123"), "gm:123:achievements");
  assert.equal(normalizeLegacyCallbackData("menu_back_123"), "gm:123:home");
  assert.equal(normalizeLegacyCallbackData("promo_enter_123"), "gm:123:promo");
});

test("legacy removed-box buttons return to the shop without charging", () => {
  for (const data of ["shop_next_123","buy_iron_123","buy_small_gift_123","buy_big_gift_123","buy_foodset_123","buy_drinkbox_123","buy_mystery_123"]) {
    assert.equal(normalizeLegacyCallbackData(data), "gb:page:123:shop");
  }
  assert.equal(normalizeLegacyCallbackData("unknown:callback"), "unknown:callback");
});

test("AI settings callbacks are bound to the user who opened the menu", () => {
  const toggle = chatAICallbackData(123456789, "toggle_on");
  assert.equal(toggle, "gai:123456789:toggle_on");
  assert.deepEqual(parseChatAICallback(toggle), { ownerId: "123456789", action: "toggle_on" });
  assert.deepEqual(parseChatAICallback(chatAICallbackData("987654321", "model:5")), { ownerId: "987654321", action: "model:5" });
  assert.equal(parseChatAICallback("gai:toggle_on"), null);
  assert.equal(parseChatAICallback("gai:123456789:unknown"), null);
  assert.throws(() => chatAICallbackData("bad-id", "mode"), TypeError);
  assert.throws(() => chatAICallbackData(123, "delete_all"), TypeError);
});

test("AI settings support the automatic model selector", () => {
  const automatic = chatAICallbackData("123456789", "auto");
  assert.equal(automatic, "gai:123456789:auto");
  assert.deepEqual(parseChatAICallback(automatic), { ownerId: "123456789", action: "auto" });
});

test("group /start confirmation lists only menu, work, and profile commands", () => {
  assert.equal(groupStartCommandsText(), "Другие команды здесь: <code>меню</code>, <code>работать</code>, <code>профиль</code>.");
});
