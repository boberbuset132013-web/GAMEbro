import test from "node:test";
import assert from "node:assert/strict";
import {isRouletteMessage,resolveRouletteRoll,ROULETTE_COST,ROULETTE_WIN_CHANCE,ROULETTE_WIN_MIN,ROULETTE_WIN_MAX,ROULETTE_WIN_COOLDOWN_SECONDS,ROULETTE_LOSS_COOLDOWN_SECONDS} from "../src/roulette.js";
test("roulette command aliases are recognized",()=>{for(const c of ["рулетка","рулет","roulette","/roulette"])assert.equal(isRouletteMessage(c),true);assert.equal(isRouletteMessage("кубы"),false);});
test("roulette uses 50 point stake and archived payout rules",()=>{assert.equal(ROULETTE_COST,50);assert.equal(ROULETTE_WIN_CHANCE,.36);assert.equal(ROULETTE_WIN_MIN,400);assert.equal(ROULETTE_WIN_MAX,650);});
test("roulette outcomes apply win and loss cooldowns",()=>{assert.deepEqual(resolveRouletteRoll(true,500),{won:true,reward:500,cooldown:ROULETTE_WIN_COOLDOWN_SECONDS});assert.deepEqual(resolveRouletteRoll(false),{won:false,reward:0,cooldown:ROULETTE_LOSS_COOLDOWN_SECONDS});assert.throws(()=>resolveRouletteRoll(true,399),RangeError);});
