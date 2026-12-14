import test from "node:test";
import assert from "node:assert/strict";
import {
  ROULETTE_COST, ROULETTE_WIN_CHANCE, ROULETTE_WIN_COOLDOWN_SECONDS,
  ROULETTE_LOSS_COOLDOWN_SECONDS, isRouletteMessage, resolveRouletteRoll,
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
