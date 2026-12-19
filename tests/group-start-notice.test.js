import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("group link confirmation advertises only the three requested group commands", async () => {
  const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
  const start = source.indexOf("async function handleStart(");
  const end = source.indexOf("\nfunction requiresPrivateChat(", start);
  assert.ok(start >= 0 && end > start, "handleStart function must exist");
  const body = source.slice(start, end);
  assert.match(body, /Команды группы: <code>меню<\/code>, <code>работать<\/code>, <code>профиль<\/code>/);
  assert.doesNotMatch(body, /Команды группы:[^\n]*(?:магазин|инвентарь|ачивки|топ|дуэль)/);
});
