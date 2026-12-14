export const ROULETTE_COST = 50;
export const ROULETTE_WIN_CHANCE = 0.36;
export const ROULETTE_WIN_MIN = 400;
export const ROULETTE_WIN_MAX = 650;
export const ROULETTE_WIN_COOLDOWN_SECONDS = 120;
export const ROULETTE_LOSS_COOLDOWN_SECONDS = 600;

export function isRouletteMessage(text) {
  const value=String(text||"").trim().toLowerCase();
  return ["рулетка","рулет","roulette","/roulette"].includes(value);
}

export function getRouletteLossCooldown(baseCooldown, effects = {}, now = Math.floor(Date.now()/1000)) {
  let cooldown = Math.max(0,Number(baseCooldown)||0);
  if (effects.equipped_item === "soda_hat") cooldown = Math.floor(cooldown/2);
  if (effects.equipped_item === "moon_medallion") cooldown = Math.max(60,cooldown-5*60);
  if (Number(effects.rubber_band_until||0) > now) cooldown = 2*60;
  return cooldown;
}
export function applyLegacyGameReward(baseReward, effects = {}, now = Math.floor(Date.now()/1000)) {
  let reward = Number(baseReward)||0;
  if (Number(effects.lemonade_bonus_until||0) > now) reward += 15;
  if (effects.equipped_item === "lollipop") reward += 100;
  if (Number(effects.coin_bonus_until||0) > now) reward = Math.trunc(reward * (1 + Number(effects.coin_bonus_percent||0)/100));
  return Math.max(0,reward);
}
export function getLegacyLuckBonus(effects = {}, now = Math.floor(Date.now()/1000)) {
  let bonus = 0;
  if (Number(effects.coin_bonus_until||0) > now) bonus += Number(effects.coin_bonus_percent||0) / 100;
  if (Number(effects.clover_bonus_until||0) > now) bonus += 0.20;
  if (Number(effects.laptop_bonus_until||0) > now) bonus += 0.05;
  if (Number(effects.dimentor_tea_until||0) > now) bonus += 0.05;
  if (Number(effects.pokofon_until||0) > now) bonus += 0.16;
  if (Number(effects.heart_luck_until||0) > now) bonus += 0.06;
  if (Number(effects.vip_permanent||0) === 1 || Number(effects.vip_until||0) > now) bonus += 0.05;
  if (effects.equipped_item === "medallion") bonus += 0.18;
  if (effects.equipped_item === "moon_medallion") bonus += 0.20;
  if (Number(effects.chef_buff_until||0) > now) bonus += 0.15;
  if (Number(effects.pass_luck_until||0) > now) bonus += Number(effects.pass_luck_percent||0) / 100;
  if (Number(effects.bad_luck_until||0) > now && Number(effects.rubber_band_until||0) <= now) bonus -= Number(effects.bad_luck_percent||0) / 100;
  return Math.max(0,bonus);
}

export function getRouletteLuckBonus(effects = {}, now = Math.floor(Date.now()/1000)) {
  return getLegacyLuckBonus(effects,now) + (Number(effects.tea_bonus_until||0)>now?0.10:0);
}

export function resolveRouletteRoll(randomValue,reward,winChance=ROULETTE_WIN_CHANCE) {
  if(typeof randomValue!=="number"||randomValue<0||randomValue>=1) throw new RangeError("randomValue must be in [0,1).");
  if(typeof winChance!=="number"||winChance<0||winChance>1) throw new RangeError("winChance must be in [0,1].");
  const won=randomValue<winChance;
  if(won&&(!Number.isInteger(reward)||reward<ROULETTE_WIN_MIN||reward>ROULETTE_WIN_MAX)) {
    throw new RangeError("Winning reward must be between 400 and 650.");
  }
  return {won,reward:won?reward:0,cooldown:won?ROULETTE_WIN_COOLDOWN_SECONDS:ROULETTE_LOSS_COOLDOWN_SECONDS};
}

export async function handleRouletteMessage(message,env) {
  if(!isRouletteMessage(message?.text)) return false;
  const chatId=message?.chat?.id,userId=String(message?.from?.id||"");
  if(!chatId||!userId) return true;
  if(message.chat.type!=="private") {
    await sendMessage(env.BOT_TOKEN,chatId,"🎰 Рулетка доступна только в личном чате с ботом.");
    return true;
  }
  const db=env.shop_db,now=Math.floor(Date.now()/1000),reservationUntil=now+5;
  await db.prepare("CREATE TABLE IF NOT EXISTS roulette_sessions (telegram_id TEXT PRIMARY KEY, blocked_until INTEGER NOT NULL DEFAULT 0, last_played_at INTEGER NOT NULL DEFAULT 0, last_result TEXT NOT NULL DEFAULT '')").run();
  await db.prepare("INSERT OR IGNORE INTO roulette_sessions (telegram_id,blocked_until,last_played_at,last_result) VALUES (?,0,0,'')")
    .bind(userId).run();
  const reserved=await db.prepare("UPDATE roulette_sessions SET blocked_until=?,last_played_at=? WHERE telegram_id=? AND blocked_until<=?")
    .bind(reservationUntil,now,userId,now).run();
  if(!Number(reserved.meta?.changes||0)) {
    const row=await db.prepare("SELECT blocked_until FROM roulette_sessions WHERE telegram_id=?").bind(userId).first();
    const left=Math.max(1,Number(row?.blocked_until||now)-now);
    await sendMessage(env.BOT_TOKEN,chatId,"⏳ Рулетка будет доступна через "+formatWait(left)+".");
    return true;
  }
  const debit=await db.prepare("UPDATE users SET balance=balance-? WHERE telegram_id=? AND balance>=?")
    .bind(ROULETTE_COST,userId,ROULETTE_COST).run();
  if(!Number(debit.meta?.changes||0)) {
    await db.prepare("UPDATE roulette_sessions SET blocked_until=0 WHERE telegram_id=? AND blocked_until=?")
      .bind(userId,reservationUntil).run();
    await sendMessage(env.BOT_TOKEN,chatId,"❌ Для рулетки нужно "+ROULETTE_COST+"🌀.");
    return true;
  }
  const userEffects=await db.prepare("SELECT tea_bonus_until,coin_bonus_until,coin_bonus_percent,clover_bonus_until,laptop_bonus_until,dimentor_tea_until,pokofon_until,equipped_item,vip_permanent,vip_until,chef_buff_until,pass_luck_until,pass_luck_percent,heart_luck_until,bad_luck_until,bad_luck_percent,rubber_band_until,lemonade_bonus_until FROM users WHERE telegram_id=?").bind(userId).first();
  const effectiveWinChance=Math.max(0,Math.min(1,ROULETTE_WIN_CHANCE+getRouletteLuckBonus(userEffects,now)));
  const outcome=resolveRouletteRoll(Math.random(),randomInt(ROULETTE_WIN_MIN,ROULETTE_WIN_MAX),effectiveWinChance);
  const payout=outcome.won?applyLegacyGameReward(outcome.reward,userEffects,now):0;
  if(outcome.won) await db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=?").bind(payout,userId).run();
  const rubberBandActive=Number(userEffects?.rubber_band_until||0)>now;
  const cooldown=outcome.won?outcome.cooldown:getRouletteLossCooldown(outcome.cooldown,userEffects,now);
  const blockedUntil=now+cooldown;
  await db.prepare("UPDATE roulette_sessions SET blocked_until=?,last_played_at=?,last_result=? WHERE telegram_id=?")
    .bind(blockedUntil,now,outcome.won?"win":"loss",userId).run();
  const user=await db.prepare("SELECT balance FROM users WHERE telegram_id=?").bind(userId).first();
  const text=outcome.won
    ?"🎰 <b>РУЛЕТКА GAMEbro</b>\n\n🎉 Повезло! Выигрыш: <b>+"+formatNumber(payout)+"🌀</b>\n💸 Ставка: −"+ROULETTE_COST+"🌀"
    :"🎰 <b>РУЛЕТКА GAMEbro</b>\n\n😵 Не повезло. Ставка потеряна: <b>−"+ROULETTE_COST+"🌀</b>.";
  await sendMessage(env.BOT_TOKEN,chatId,text+"\n"+(!outcome.won&&rubberBandActive?"🩹 Резинка сократила блокировку до 2 минут.\n":"")+"💰 Баланс: <b>"+formatNumber(user?.balance||0)+"🌀</b>\n⏳ Следующая игра через "+formatWait(cooldown)+".");
  return true;
}

function randomInt(min,max) { return Math.floor(Math.random()*(max-min+1))+min; }
function formatNumber(value) { return Number(value||0).toLocaleString("ru-RU"); }
function formatWait(seconds) {
  const sec=Math.max(0,Math.ceil(Number(seconds)||0));
  const minutes=Math.floor(sec/60),remaining=sec%60;
  return minutes?minutes+" мин "+remaining+" сек":remaining+" сек";
}
async function sendMessage(token,chatId,text) {
  const response=await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({chat_id:chatId,text,parse_mode:"HTML",disable_web_page_preview:true}),
  });
  const result=await response.json();
  if(!response.ok||result?.ok!==true) throw new Error("Telegram sendMessage failed: "+(result?.description||response.status));
  return result.result;
}
