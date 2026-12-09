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


test("luck tea increases roulette win chance by 15 percent relative",()=>{\n  assert.equal(resolveRouletteRoll(0.413,500,true).won,true);\n  assert.equal(resolveRouletteRoll(0.414,500,true).won,false);\n  assert.equal(resolveRouletteRoll(0.36,500,false).won,false);\n});\n