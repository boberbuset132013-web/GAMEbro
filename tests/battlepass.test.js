import test from "node:test";
import assert from "node:assert/strict";
import { BATTLE_PASS_OPENS_AT, getBattlePassCountdown, buildBattlePassMessage } from "../src/battlepass.js";

test("battle pass opens at 17:30 Moscow time on 14 December 2026", () => {
  assert.equal(BATTLE_PASS_OPENS_AT, Date.parse("2026-12-14T14:30:00.000Z"));
});

test("battle pass countdown reports two days at the matching UTC instant", () => {
  const result = getBattlePassCountdown(Date.parse("2026-12-12T14:30:00.000Z"));
  assert.deepEqual(result, { remainingMs: 172800000, days: 2, hours: 0, minutes: 0, seconds: 0, opened: false });
});

test("battle pass countdown stops at zero and reports timer completion", () => {
  const result = getBattlePassCountdown(BATTLE_PASS_OPENS_AT + 1000);
  assert.equal(result.remainingMs, 0);
  assert.equal(result.opened, true);
  assert.match(buildBattlePassMessage(BATTLE_PASS_OPENS_AT), /Таймер завершён/);
});
