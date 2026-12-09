import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCommand, TELEGRAM_BOT_COMMANDS } from "../src/index.js";

test("creator command works in text and slash-command forms", () => {
  assert.equal(normalizeCommand("создатели"), "создатели");
  assert.equal(normalizeCommand("создатель"), "создатель");
  assert.equal(normalizeCommand("/creators"), "создатели");
  assert.equal(normalizeCommand("/creators@GAMEbroBot"), "создатели");
});

test("Telegram command menu exposes the creators command in Russian", () => {
  const command = TELEGRAM_BOT_COMMANDS.find((item) => item.command === "creators");
  assert.deepEqual(command, { command: "creators", description: "Команда проекта" });
});

test("creator attribution points to the exact requested Telegram username", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
  assert.match(source, /const CREATOR_USERNAME = "Spamton_BigShot_hahaha"/);
  assert.match(source, /Создатель бота: /);
});
