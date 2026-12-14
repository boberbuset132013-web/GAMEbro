import test from "node:test";
import assert from "node:assert/strict";
import {
  ROULETTE_COST, ROULETTE_WIN_CHANCE, ROULETTE_WIN_COOLDOWN_SECONDS,
  ROULETTE_LOSS_COOLDOWN_SECONDS, applyLegacyGameReward, getLegacyLuckBonus, getRouletteLossCooldown, getRouletteLuckBonus, isRouletteMessage, resolveRouletteRoll,
} from "../src/roulette.js";

test("roulette command aliases are recognized",()=>{
  for(const value of ["рулетка","рулет","roulette","/roulette"]) assert.equal(isRouletteMessage(value),true);
  assert.equal(isRouletteMessage("кубы"),false);
});

test("roulette uses a 50-point stake and the documented legacy win range",()=>{
  assert.equal(ROULETTE_COST,50);
  assert.equal(ROULETTE_WIN_CHANCE,0.36);
  assert.equal(resolveRouletteRoll(0.35,500).reward,500);
  assert.equal(resolveRouletteRoll(0.36,500).won,false);
});

test("roulette applies separate win and loss cooldowns",()=>{
  assert.equal(resolveRouletteRoll(0.1,400).cooldown,ROULETTE_WIN_COOLDOWN_SECONDS);
  assert.equal(resolveRouletteRoll(0.9,400).cooldown,ROULETTE_LOSS_COOLDOWN_SECONDS);
  assert.equal(resolveRouletteRoll(0.9,400).reward,0);
});

test("tea adds ten percentage points to roulette win chance when active",()=>{
  assert.equal(resolveRouletteRoll(0.45,500,ROULETTE_WIN_CHANCE+0.10).won,true);
  assert.equal(resolveRouletteRoll(0.46,500,ROULETTE_WIN_CHANCE+0.10).won,false);
  assert.throws(()=>resolveRouletteRoll(0.1,500,1.1),RangeError);
});

test("legacy item luck effects stack and expire independently",()=>{
  const now=1000;
  const bonus=getRouletteLuckBonus({
    tea_bonus_until:1100,
    coin_bonus_until:1100,
    coin_bonus_percent:18,
    clover_bonus_until:1100,
    laptop_bonus_until:1100,
    dimentor_tea_until:1100,
    pokofon_until:1100,
    heart_luck_until:1100,
    bad_luck_until:1100,
    bad_luck_percent:10,
  },now);
  assert.equal(Number(bonus.toFixed(2)),0.70);
  assert.equal(getRouletteLuckBonus({
    tea_bonus_until:999,
    coin_bonus_until:999,
    coin_bonus_percent:18,
    clover_bonus_until:999,
  },now),0);
});

test("rubber band blocks negative luck while active",()=>{
  const now=1000;
  assert.equal(getRouletteLuckBonus({
    coin_bonus_until:1100,
    coin_bonus_percent:18,
    bad_luck_until:1100,
    bad_luck_percent:10,
    rubber_band_until:1100,
  },now),0.18);
});

test("battle pass luck also affects games while its timer is active",()=>{
  assert.equal(getLegacyLuckBonus({pass_luck_until:1100,pass_luck_percent:50},1000),0.5);
  assert.equal(getLegacyLuckBonus({pass_luck_until:999,pass_luck_percent:50},1000),0);
});

test("legacy item effects modify game payouts",()=>{
  assert.equal(applyLegacyGameReward(500,{},1000),500);
  assert.equal(applyLegacyGameReward(500,{
    lemonade_bonus_until:1100,
    equipped_item:"lollipop",
    coin_bonus_until:1100,
    coin_bonus_percent:18,
  },1000),725);
  assert.equal(applyLegacyGameReward(500,{
    coin_bonus_until:1100,
    coin_bonus_percent:-3,
  },1000),485);
});

test("Soda Hat, Moon Medallion and Rubber Band modify roulette loss cooldown",()=>{
  assert.equal(getRouletteLossCooldown(600,{equipped_item:"soda_hat"},1000),300);
  assert.equal(getRouletteLossCooldown(600,{equipped_item:"moon_medallion"},1000),300);
  assert.equal(getRouletteLossCooldown(600,{equipped_item:"soda_hat",rubber_band_until:1100},1000),120);
});
