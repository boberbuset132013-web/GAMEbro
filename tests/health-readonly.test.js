import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("health endpoint is read-only for webhook and D1", async () => {
  const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
  const start = source.indexOf("async function healthCheck(");
  const end = source.indexOf("\nfunction getButtonDiagnostics(", start);
  assert.ok(start >= 0 && end > start, "healthCheck function must exist");
  const healthBody = source.slice(start, end);
  assert.doesNotMatch(healthBody, /ensureWebhookSubscriptions|setWebhook|ensureSchema/);
  assert.match(healthBody, /SELECT COUNT\(\*\) AS total FROM users/);
});

test("schema initialization never deletes existing promo records", async () => {
  const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
  const start = source.indexOf("async function initializeSchema(");
  const end = source.indexOf("\nasync function handleUpdate(", start);
  assert.ok(start >= 0 && end > start, "initializeSchema function must exist");
  const schemaBody = source.slice(start, end);
  assert.doesNotMatch(schemaBody, /DELETE\s+FROM\s+(promo_codes|promo_redemptions)/i);
});
