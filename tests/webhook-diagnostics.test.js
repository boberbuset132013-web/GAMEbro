import test from "node:test";
import assert from "node:assert/strict";
import { summarizeTelegramUpdate } from "../src/index.js";

test("summarizes plain-text group commands without storing message content", () => {
  assert.deepEqual(
    summarizeTelegramUpdate({
      update_id: 10,
      message: { text: "магазин", chat: { type: "group" } },
    }),
    { updateType: "message", chatType: "group", command: "магазин" },
  );
  assert.deepEqual(
    summarizeTelegramUpdate({
      update_id: 11,
      message: { text: "работать", chat: { type: "supergroup" } },
    }),
    { updateType: "message", chatType: "supergroup", command: "работать" },
  );
});

test("summarizes bot-addressed slash commands and ordinary text safely", () => {
  assert.deepEqual(
    summarizeTelegramUpdate({
      update_id: 12,
      message: { text: "/shop@GAMEbroBot", chat: { type: "group" } },
    }),
    { updateType: "message", chatType: "group", command: "магазин" },
  );
  assert.deepEqual(
    summarizeTelegramUpdate({
      update_id: 13,
      message: { text: "привет всем", chat: { type: "group" } },
    }),
    { updateType: "message", chatType: "group", command: "обычный текст" },
  );
});

test("summarizes callback queries and updates without messages", () => {
  assert.deepEqual(
    summarizeTelegramUpdate({
      callback_query: { message: { chat: { type: "private" } } },
    }),
    { updateType: "callback_query", chatType: "private", command: "кнопка" },
  );
  assert.deepEqual(
    summarizeTelegramUpdate({ update_id: 14 }),
    { updateType: "other", chatType: "unknown", command: "прочее" },
  );
});
