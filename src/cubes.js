import { applyLegacyGameReward, getLegacyLuckBonus } from "./roulette.js";
export const CUBES_COST = 50;
const CUBES_COOLDOWN_SECONDS = 60;
const CUBES_WIN_THRESHOLD = 13;
const CUBES_REWARD_MIN = 200;
const CUBES_REWARD_MAX = 300;

export function isCubesMessage(text) {
  const value = String(text || "").trim().toLowerCase();
  return ["кубы", "кубики", "cubes", "/cubes"].includes(value);
}

const CUBES_BASE_WIN_CHANCE = 56 / 216;

export function resolveCubesRoll(dice, reward = 0, luckBonus = 0, luckRoll = 0.9999999999999999) {
  if (!Array.isArray(dice) || dice.length !== 3 ||
      dice.some((value) => !Number.isInteger(value) || value < 1 || value > 6)) {
    throw new TypeError("Three dice values from 1 to 6 are required.");
  }
  if (typeof luckBonus !== "number" || !Number.isFinite(luckBonus) || luckBonus < -1 || luckBonus > 1) {
    throw new RangeError("luckBonus must be between -1 and 1.");
  }
  if (typeof luckRoll !== "number" || luckRoll < 0 || luckRoll >= 1) {
    throw new RangeError("luckRoll must be in [0,1).");
  }
  const total = dice.reduce((sum, value) => sum + value, 0);
  const naturalWin = total >= CUBES_WIN_THRESHOLD;
  let won = naturalWin;
  let luckTriggered = false;
  let luckBlocked = false;
  if (!naturalWin && luckBonus > 0) {
    const procChance = Math.min(1, luckBonus / (1 - CUBES_BASE_WIN_CHANCE));
    luckTriggered = luckRoll < procChance;
    won = luckTriggered;
  } else if (naturalWin && luckBonus < 0) {
    const cancelChance = Math.min(1, -luckBonus / CUBES_BASE_WIN_CHANCE);
    luckBlocked = luckRoll < cancelChance;
    won = !luckBlocked;
  }
  if (won && (!Number.isInteger(reward) || reward < CUBES_REWARD_MIN || reward > CUBES_REWARD_MAX)) {
    throw new RangeError("Winning reward must be between 200 and 300.");
  }
  return { dice: [...dice], total, naturalWin, luckTriggered, luckBlocked, won, reward: won ? reward : 0 };
}

export async function handleCubesMessage(message, env) {
  if (!isCubesMessage(message?.text)) return false;
  const db = env.shop_db;
  const userId = String(message.from.id);
  const now = Math.floor(Date.now() / 1000);

  await db.prepare(
    "CREATE TABLE IF NOT EXISTS cube_cooldowns (" +
      "telegram_id TEXT PRIMARY KEY, last_played_at INTEGER NOT NULL)",
  ).run();

  const reserved = await db.prepare(
    "INSERT INTO cube_cooldowns (telegram_id,last_played_at) VALUES (?,?) " +
    "ON CONFLICT(telegram_id) DO UPDATE SET last_played_at=excluded.last_played_at " +
    "WHERE cube_cooldowns.last_played_at <= ?",
  ).bind(userId, now, now - CUBES_COOLDOWN_SECONDS).run();

  if (Number(reserved.meta?.changes || 0) === 0) {
    const row = await db.prepare("SELECT last_played_at FROM cube_cooldowns WHERE telegram_id = ?")
      .bind(userId).first();
    const remaining = Math.max(1, CUBES_COOLDOWN_SECONDS - (now - Number(row?.last_played_at || now)));
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      "⏳ Следующий бросок будет доступен через " + remaining + " сек.");
    return true;
  }

  const debit = await db.prepare("UPDATE users SET balance=balance-? WHERE telegram_id=? AND balance>=?")
    .bind(CUBES_COST,userId,CUBES_COST).run();
  if (Number(debit.meta?.changes || 0) === 0) {
    await db.prepare("DELETE FROM cube_cooldowns WHERE telegram_id=? AND last_played_at=?")
      .bind(userId,now).run();
    await sendMessage(env.BOT_TOKEN,message.chat.id,"❌ Для игры в кубы нужно " + CUBES_COST + "🌀.");
    return true;
  }

  const luckEffects = await db.prepare(
    "SELECT coin_bonus_until,coin_bonus_percent,clover_bonus_until,laptop_bonus_until,dimentor_tea_until,pokofon_until,equipped_item,vip_permanent,vip_until,chef_buff_until,pass_luck_until,pass_luck_percent,heart_luck_until,bad_luck_until,bad_luck_percent,rubber_band_until,lemonade_bonus_until FROM users WHERE telegram_id=?",
  ).bind(userId).first();
  const luckBonus = getLegacyLuckBonus(luckEffects,now);
  const dice = [];
  try {
    for (let index = 0; index < 3; index += 1) {
      const result = await sendDice(env.BOT_TOKEN, message.chat.id);
      dice.push(result.dice.value);
    }
  } catch (error) {
    await db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=?")
      .bind(CUBES_COST,userId).run();
    await db.prepare("DELETE FROM cube_cooldowns WHERE telegram_id = ? AND last_played_at = ?")
      .bind(userId, now).run();
    throw error;
  }

  const reward = randomInt(CUBES_REWARD_MIN, CUBES_REWARD_MAX);
  const outcome = resolveCubesRoll(dice, reward, luckBonus, Math.random());
  const payout = outcome.won ? applyLegacyGameReward(outcome.reward,luckEffects,now) : 0;
  if (outcome.won) {
    await db.prepare("UPDATE users SET balance = balance + ? WHERE telegram_id = ?")
      .bind(payout, userId).run();
  }

  const user = await db.prepare("SELECT balance FROM users WHERE telegram_id = ?").bind(userId).first();
  const diceFaces = dice.map((value) => ["⚀","⚁","⚂","⚃","⚄","⚅"][value - 1]).join(" + ");
  const outcomeText = outcome.won
    ? "🎉 <b>Победа!</b> Начислено: <b>+" + payout + "🌀</b>"
    : "В этот раз победы нет. Ставка −" + CUBES_COST + "🌀."; 
  const luckText = outcome.luckTriggered
    ? "\\n🍀 Удача изменила исход броска!"
    : outcome.luckBlocked ? "\\n💀 Негативная удача помешала победе." : "";
  await sendMessage(env.BOT_TOKEN, message.chat.id,
    "🎲 <b>КУБЫ GAMEbro</b>\n💸 Стоимость броска: −" + CUBES_COST + "🌀\n━━━━━━━━━━━━━━━━\n" +
    diceFaces + " = <b>" + outcome.total + "</b>\n\n" +
    outcomeText + luckText + "\n" +
    "💰 Баланс: <b>" + formatNumber(user?.balance || 0) + "🌀</b>\n" +
    "🏆 Для победы нужно набрать 13 или больше.\n" +
    "⏳ Следующий бросок через 60 секунд.");
  return true;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("ru-RU");
}

async function sendDice(token, chatId) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/sendDice", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, emoji: "🎲" }),
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true || !Number.isInteger(result?.result?.dice?.value) ||
      result.result.dice.value < 1 || result.result.dice.value > 6) {
    throw new Error("Telegram sendDice failed: " + (result?.description || response.status));
  }
  return result.result;
}

async function sendMessage(token, chatId, text) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true) {
    throw new Error("Telegram sendMessage failed: " + (result?.description || response.status));
  }
  return result.result;
}
