import test from "node:test";
import assert from "node:assert/strict";
import { ensureTelegramGroupMessageAccess } from "../src/index.js";

function telegramResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  };
}

test("does not change settings when group messages are already readable", async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url.split("/").pop());
    return telegramResponse({
      ok: true,
      result: { can_read_all_group_messages: true },
    });
  };

  const result = await ensureTelegramGroupMessageAccess("test-token", fetchImpl);

  assert.deepEqual(result, {
    checked: true,
    enabled: true,
    repaired: false,
    error: null,
  });
  assert.deepEqual(calls, ["getMe"]);
});

test("enables group message access and verifies the setting", async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    const method = url.split("/").pop();
    calls.push({ method, body: options.body ? JSON.parse(options.body) : null });

    if (method === "getMe" && calls.length === 1) {
      return telegramResponse({ ok: true, result: { can_read_all_group_messages: false } });
    }
    if (method === "setMySettings") {
      return telegramResponse({ ok: true, result: true });
    }
    return telegramResponse({ ok: true, result: { can_read_all_group_messages: true } });
  };

  const result = await ensureTelegramGroupMessageAccess("test-token", fetchImpl);

  assert.deepEqual(result, {
    checked: true,
    enabled: true,
    repaired: true,
    error: null,
  });
  assert.deepEqual(calls.map((call) => call.method), ["getMe", "setMySettings", "getMe"]);
  assert.deepEqual(calls[1].body, { can_read_all_group_messages: true });
});

test("reports a rejected privacy-setting change without claiming it was fixed", async () => {
  const fetchImpl = async (url) => {
    const method = url.split("/").pop();
    if (method === "getMe") {
      return telegramResponse({ ok: true, result: { can_read_all_group_messages: false } });
    }
    return telegramResponse({ ok: false, description: "Not enough rights" }, 400);
  };

  const result = await ensureTelegramGroupMessageAccess("test-token", fetchImpl);

  assert.deepEqual(result, {
    checked: true,
    enabled: false,
    repaired: false,
    error: "Not enough rights",
  });
});

test("reports Telegram/network failures without throwing", async () => {
  const result = await ensureTelegramGroupMessageAccess("test-token", async () => {
    throw new Error("network unavailable");
  });

  assert.deepEqual(result, {
    checked: false,
    enabled: null,
    repaired: false,
    error: "network unavailable",
  });
});
