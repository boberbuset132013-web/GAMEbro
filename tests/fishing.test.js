import test from "node:test";
import assert from "node:assert/strict";
import {
  FISH_DB,
  FISH_LOCATIONS,
  RODS,
  BOX_ITEMS,
  BOXES,
  TARGET_FORCE,
  defaultFishingState,
  normalizeFishingState,
  baitLevelPrice,
  baitCapacityPrice,
  baitMaxCount,
  slotUpgradePrice,
  weightedChoice,
  rollRarity,
  pickFish,
  calculateGoodChance,
  calculateBiteWait,
  getPullDrain,
  getBiteWindowStatus,
  isBiteReadyForNotification,
  resolvePullTargetClick,
  isFishingMessage,
  fishingItemLabel,
} from "../src/fishing.js";

test("fishing catalog keeps all six lakes and 70 catch entries", () => {
  assert.equal(Object.keys(FISH_LOCATIONS).length, 6);
  assert.equal(Object.values(FISH_DB).reduce((sum, list) => sum + list.length, 0), 70);
  assert.equal(FISH_DB[6].find((fish) => fish[1] === "Вечный страж")[2], 8000000);
  assert.equal(FISH_LOCATIONS[6].vipOnly, true);
});

test("fishing catalog includes ten rods, four crates and forty crate items", () => {
  assert.equal(Object.keys(RODS).length, 10);
  assert.equal(Object.keys(BOXES).length, 4);
  assert.equal(Object.keys(BOX_ITEMS).length, 40);
  assert.deepEqual(TARGET_FORCE.divine, [70, 90]);
});

test("bait and catch-slot upgrade prices follow the TXT progression", () => {
  assert.equal(baitLevelPrice(1), 2000);
  assert.equal(baitLevelPrice(7), 20000);
  assert.equal(baitCapacityPrice(3), 8000);
  assert.equal(baitMaxCount(7), 70);
  assert.equal(slotUpgradePrice(3), 5000);
  assert.equal(slotUpgradePrice(20), 56000);
});

test("fishing state is safely normalized and clamps invalid levels", () => {
  const state = normalizeFishingState({
    loc: 99, rod: 100, baitLevel: 99, baitCapacity: 99,
    baitCount: 999, slots: 50, unlocked: [2,2,99,-1],
  }, 1234);
  assert.equal(state.loc, 1);
  assert.equal(state.rod, 1);
  assert.equal(state.baitLevel, 7);
  assert.equal(state.baitCapacity, 7);
  assert.equal(state.baitCount, 70);
  assert.equal(state.slots, 20);
  assert.deepEqual(state.unlocked, [1,2]);
  assert.equal(defaultFishingState(42).baitRefillAt, 42);
});

test("weighted rarity rolls use only the configured rarity groups", () => {
  assert.equal(weightedChoice({a:1,b:3}, () => 0), "a");
  assert.equal(weightedChoice({a:1,b:3}, () => 0.99), "b");
  assert.equal(rollRarity(false, () => 0), "common");
  assert.equal(rollRarity(true, () => 0), "rare");
  assert.equal(rollRarity(true, () => 0.99999), "divine");
});

test("fish selection falls back to local species when a rarity is absent", () => {
  const fish = pickFish(2, "not-a-rarity", () => 0);
  assert.equal(fish[1], "Форель");
});

test("rare catch chance applies the rod, spot and boost bonuses with a cap", () => {
  assert.equal(calculateGoodChance({spotIsGood:false,rodId:1,distance:1}), 0.35);
  assert.equal(calculateGoodChance({spotIsGood:true,rodId:10,distance:15,rareBonus:100,fishLuck:100,blueCheck:true}), 0.95);
});

test("baitless cast takes three times longer before reductions", () => {
  assert.equal(calculateBiteWait({baitLevel:1,baitCount:0,random:()=>0}), 30);
  assert.equal(calculateBiteWait({baitLevel:1,baitCount:10,random:()=>0}), 10);
});

test("pull force waits two seconds and drains only one tick per interaction", () => {
  const pull = {startedAtMs:100000,force:10,drain:2,drainedTicks:0};
  assert.deepEqual(getPullDrain(pull,101999), {force:10,drainedTicks:0,nextDrainAtMs:102000});
  const first = getPullDrain(pull,102000);
  assert.deepEqual(first, {force:8,drainedTicks:1,nextDrainAtMs:103500});
  assert.deepEqual(getPullDrain({...pull,...first},102500), first);
  const delayed = getPullDrain({...pull,...first},110000);
  assert.deepEqual(delayed, {force:6,drainedTicks:2,nextDrainAtMs:111500});
  assert.deepEqual(getPullDrain({...pull,...delayed},111500), {force:4,drainedTicks:3,nextDrainAtMs:113000});
});

test("fishing messages include fishing, catch, selling and pending-item commands", () => {
  for (const command of ["рыбачить","рыбалка","улов","мой улов","рыба","продать улов","продать рыбу","забрать предметы рыбалки"]) {
    assert.equal(isFishingMessage(command), true, command);
  }
  assert.equal(isFishingMessage("магазин"), false);
});

test("a delayed callback cannot instantly drain all missed pull ticks", () => {
  const startedAtMs = 50000;
  const pull = {startedAtMs,force:10,drain:1,drainedTicks:0};
  assert.equal(getPullDrain(pull,startedAtMs+1999).force,10);
  const delayed = getPullDrain(pull,startedAtMs+20000);
  assert.equal(delayed.force,9);
  assert.equal(delayed.drainedTicks,1);
  assert.equal(delayed.nextDrainAtMs,startedAtMs+21500);
});

test("fishing item IDs display their actual crate and boost names", () => {
  assert.equal(fishingItemLabel("box_wooden"), "📦 Деревянный ящик");
  assert.equal(fishingItemLabel("ft_3"), "🪝 Божественный крючок");
  assert.equal(fishingItemLabel("not_a_fishing_item"), null);
});

test("the hook window has waiting, ready and expired phases",()=>{
  const cast={phase:"waiting",biteAt:110,biteUntil:113};
  assert.equal(getBiteWindowStatus(cast,109),"waiting");
  assert.equal(getBiteWindowStatus(cast,110),"ready");
  assert.equal(getBiteWindowStatus(cast,113),"ready");
  assert.equal(getBiteWindowStatus(cast,114),"expired");
  assert.equal(getBiteWindowStatus({phase:"choose_spot"},110),"inactive");
});

test("pull minigame adds force only when the moving target is clicked",()=>{
  const pull={force:4,power:3,correctPos:1};
  assert.deepEqual(resolvePullTargetClick(pull,1,2),{hitTarget:true,force:7,correctPos:2});
  assert.deepEqual(resolvePullTargetClick(pull,0,2),{hitTarget:false,force:4,correctPos:1});
});

test("automatic bite notification waits for bite time and needs a saved message", () => {
  const cast={phase:"waiting",biteAt:200,biteUntil:320,chatId:"-100123",messageId:55,biteNotified:false};
  assert.equal(isBiteReadyForNotification(cast,199),false);
  assert.equal(isBiteReadyForNotification(cast,200),true);
  assert.equal(isBiteReadyForNotification({...cast,biteNotified:true},200),false);
  assert.equal(isBiteReadyForNotification({...cast,messageId:0},200),false);
  assert.equal(isBiteReadyForNotification({...cast,phase:"choose_spot"},200),false);
});
