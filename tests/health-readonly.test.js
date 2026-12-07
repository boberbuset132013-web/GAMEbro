import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("health endpoint only reads webhook diagnostics and never repairs webhook settings", async () => {
  const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
  const start = source.indexOf("async function healthCheck(");
  const end = source.indexOf("\nasync function getButtonDiagnostics(", start);
  assert.ok(start >= 0 && end > start, "healthCheck function must exist");
  const healthBody = source.slice(start, end);
  assert.doesNotMatch(healthBody, /ensureWebhookSubscriptions|setWebhook/);
  assert.doesNotMatch(source, /function ensureWebhookSubscriptions/);
});
