import test from "node:test";
import assert from "node:assert/strict";
import {
  BATTLE_PASS_OPENS_AT,
  BATTLE_PASS_TASKS,
  getBattlePassCountdown,
  getBattlePassCost,
  getBattlePassReward,
  createBattlePassTaskSet,
  buildBattlePassMessage,
} from "../src/battlepass.js";

test("battle pass opens at 17:30 Moscow time on 14 December 2026", () => {
  assert.equal(BATTLE_PASS_OPENS_AT, Date.parse("2026-12-14T14:30:00.000Z"));
});

test("countdown reaches zero at the launch instant", () => {
  const result = getBattlePassCountdown(Date.parse("2026-12-12T14:30:00.000Z"));
  assert.deepEqual(result, { remainingMs: 172800000, days: 2, hours: 0, minutes: 0, seconds: 0, opened: false });
  assert.equal(getBattlePassCountdown(BATTLE_PASS_OPENS_AT + 1000).opened, true);
  assert.match(buildBattlePassMessage(BATTLE_PASS_OPENS_AT), /30 ячеек/);
});

test("all 30 cell costs use the requested price ranges", () => {
  assert.deepEqual(
    Array.from({ length: 30 }, (_, index) => getBattlePassCost(index + 1)),
    [
      100,100,100,100,100,
      250,250,250,250,250,
      500,500,500,500,500,500,500,500,500,500,
      900,900,900,900,900,
      1250,1250,1250,1250,1250,
    ],
  );
  assert.equal(getBattlePassCost(0), null);
  assert.equal(getBattlePassCost(31), null);
});

test("special rewards are placed in cells 10, 20, 25 and 30", () => {
  assert.equal(getBattlePassReward(10).item, "battlepass_bag");
  assert.equal(getBattlePassReward(20).item, "battlepass_icicle");
  assert.equal(getBattlePassReward(25).item, "battlepass_dimentor_cookies");
  assert.deepEqual(getBattlePassReward(30), { type: "vip", days: 7, title: "👑 VIP на 7 дней" });
});

test("gold rewards follow the three-points-one-gold cycle and never exceed 0.2 gold", () => {
  const rewards = Array.from({ length: 30 }, (_, index) => getBattlePassReward(index + 1));
  const gold = rewards
    .map((reward, index) => ({ slot: index + 1, ...reward }))
    .filter((reward) => reward.type === "gold");
  assert.deepEqual(gold.map((reward) => reward.slot), [4, 8, 12, 16, 24, 28]);
  assert.deepEqual(gold.map((reward) => reward.bits), [1, 2, 1, 2, 2, 1]);
  assert.ok(gold.every((reward) => reward.bits <= 2));
});

test("the pass contains 15 distinct possible tasks and shows 3 at a time", () => {
  assert.equal(BATTLE_PASS_TASKS.length, 15);
  assert.equal(new Set(BATTLE_PASS_TASKS.map((task) => task.id)).size, 15);
  const selected = createBattlePassTaskSet([], () => 0.25);
  assert.equal(selected.length, 3);
  assert.equal(new Set(selected.map((task) => task.id)).size, 3);
});

test("next task set does not immediately repeat the completed three", () => {
  const first = createBattlePassTaskSet([], () => 0.3);
  const second = createBattlePassTaskSet(first.map((task) => task.id), () => 0.7);
  assert.equal(second.length, 3);
  assert.ok(second.every((task) => !first.some((old) => old.id === task.id)));
});
