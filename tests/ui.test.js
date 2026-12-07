import test from "node:test";
import assert from "node:assert/strict";
import { MAIN_MENU_ACTIONS, mainMenuKeyboard, normalizeLegacyCallbackData } from "../src/ui.js";

test("main menu contains exactly the six requested navigation sections", () => {
  const labels = MAIN_MENU_ACTIONS.map(([label]) => label);
  assert.deepEqual(labels, [
    "👤 Профиль",
    "🛒 Магазин",
    "🎒 Инвентарь",
    "🏆 Достижения",
    "📊 Топ игроков",
    "❔ Помощь",
  ]);
  assert.equal(labels.some((label) => /работ|дуэл|промокод/i.test(label)), false);
});

test("main menu creates six valid owner-scoped Telegram callback payloads", () => {
  const markup = mainMenuKeyboard(123456789);
  const rows = markup.reply_markup.inline_keyboard;
  const buttons = rows.flat();
  assert.equal(buttons.length, 6);
  assert.deepEqual(rows.map((row) => row.length), [2, 2, 2]);
  assert.deepEqual(buttons.map((button) => button.callback_data), [
    "gm:123456789:profile",
    "gm:123456789:shop",
    "gm:123456789:inventory",
    "gm:123456789:achievements",
    "gm:123456789:top",
    "gm:123456789:help",
  ]);
  for (const button of buttons) {
    assert.ok(button.callback_data.length <= 64);
    assert.equal(typeof button.text, "string");
  }
});

test("main menu rejects missing or malformed Telegram user IDs", () => {
  assert.throws(() => mainMenuKeyboard(undefined), TypeError);
  assert.throws(() => mainMenuKeyboard("12:34"), TypeError);
});

test("legacy menu callbacks are converted to the current callback format", () => {
  assert.equal(normalizeLegacyCallbackData("menu_shop_123"), "gb:page:123:shop");
  assert.equal(normalizeLegacyCallbackData("menu_limits_123"), "gb:page:123:limits");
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
  assert.equal(normalizeLegacyCallbackData("buy_iron_123"), "gb:page:123:archive");
  assert.equal(normalizeLegacyCallbackData("unknown:callback"), "unknown:callback");
});
