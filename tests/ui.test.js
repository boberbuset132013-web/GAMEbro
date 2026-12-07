import test from "node:test";
import assert from "node:assert/strict";
import { MAIN_MENU_ACTIONS, mainMenuKeyboard, normalizeLegacyCallbackData, chatAICallbackData, parseChatAICallback } from "../src/ui.js";

test("main menu contains navigation, promo entry and daily promo sections", () => {
  const labels = MAIN_MENU_ACTIONS.map(([label]) => label);
  assert.deepEqual(labels, [
    "👤 Профиль",
    "🛒 Магазин",
    "🎒 Инвентарь",
    "🏆 Достижения",
    "📊 Топ игроков",
    "⚔️ Дуэли",
    "❔ Помощь",
    "🎫 Ввести промокод",
    "🎁 Промокоды дня",
  ]);
  assert.equal(labels.some((label) => /работ/i.test(label)), false);
});

test("main menu creates valid Telegram callback payloads for the owner", () => {
  const markup = mainMenuKeyboard(123456789);
  const rows = markup.reply_markup.inline_keyboard;
  const buttons = rows.flat();
  assert.equal(buttons.length, 9);
  assert.deepEqual(rows.map((row) => row.length), [2, 2, 2, 2, 1]);
  for (const button of buttons) {
    assert.ok(button.callback_data.startsWith("gm:123456789:"));
    assert.ok(button.callback_data.length <= 64);
  }
  assert.equal(buttons.some((button) => /work/i.test(button.callback_data)), false);
  assert.equal(buttons.some((button) => button.callback_data.endsWith(":duels")), true);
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

test("legacy purchase buttons are mapped without changing their owner", () => {
  assert.equal(normalizeLegacyCallbackData("buy_bit_123"), "gb:buy:123:gold_bit");
  assert.equal(normalizeLegacyCallbackData("buy_gold10_123"), "gb:buy:123:gold10");
  assert.equal(normalizeLegacyCallbackData("buy_limit_backpack_123"), "gb:buy:123:backpack");
  assert.equal(normalizeLegacyCallbackData("buy_perk_soda_hat_123"), "gb:buy:123:soda_hat");
  assert.equal(normalizeLegacyCallbackData("shop_next_123"), "gb:page:123:archive");
  assert.equal(normalizeLegacyCallbackData("buy_iron_123"), "gb:buy:123:iron_box");
  assert.equal(normalizeLegacyCallbackData("buy_small_gift_123"), "gb:buy:123:small_gift");
  assert.equal(normalizeLegacyCallbackData("buy_big_gift_123"), "gb:buy:123:big_gift");
  assert.equal(normalizeLegacyCallbackData("buy_foodset_123"), "gb:buy:123:dimentor_food_set");
  assert.equal(normalizeLegacyCallbackData("buy_drinkbox_123"), "gb:buy:123:drinks_box");
  assert.equal(normalizeLegacyCallbackData("buy_mystery_123"), "gb:buy:123:mystery_box");
  assert.equal(normalizeLegacyCallbackData("unknown:callback"), "unknown:callback");
});

test("AI settings callbacks are bound to the user who opened the menu", () => {
  const toggle = chatAICallbackData(123456789, "toggle_on");
  assert.equal(toggle, "gai:123456789:toggle_on");
  assert.deepEqual(parseChatAICallback(toggle), {
    ownerId: "123456789",
    action: "toggle_on",
  });
  assert.deepEqual(parseChatAICallback(chatAICallbackData("987654321", "model:5")), {
    ownerId: "987654321",
    action: "model:5",
  });
  assert.equal(parseChatAICallback("gai:toggle_on"), null);
  assert.equal(parseChatAICallback("gai:123456789:unknown"), null);
  assert.throws(() => chatAICallbackData("bad-id", "mode"), TypeError);
  assert.throws(() => chatAICallbackData(123, "delete_all"), TypeError);
});

test("AI settings support the automatic model selector", () => {
  const automatic = chatAICallbackData("123456789", "auto");
  assert.equal(automatic, "gai:123456789:auto");
  assert.deepEqual(parseChatAICallback(automatic), {
    ownerId: "123456789",
    action: "auto",
  });
});
