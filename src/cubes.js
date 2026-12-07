const CUBES_COOLDOWN_SECONDS = 60;
const CUBES_WIN_THRESHOLD = 13;

export function isCubesMessage(text) {
  const value = String(text || "").trim().toLowerCase();
  return ["кубы", "кубики", "cubes", "/cubes"].includes(value);
}

export function resolveCubesRoll(dice, reward = 0) {
  if (!Array.isArray(dice) || dice.length !== 3 ||
      dice.some((value) => !Number.isInteger(value) || value < 1 || value > 6)) {
    throw new TypeError("Three dice values from 1 to 6 are required.");
  }
  const total = dice.reduce((sum, value) => sum + value, 0);
  const won = total >= CUBES_WIN_THRESHOLD;
  if (won && (!Number.isInteger(reward) || reward < 100 || reward > 300)) {
    throw new RangeError("Winning reward must be between 100 and 300.");
  }
  return { dice: [...dice], total, won, reward: won ? reward : 0 };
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

  const dice = [randomDie(), randomDie(), randomDie()];
  const reward = randomInt(100, 300);
  const result = resolveCubesRoll(dice, reward);
  const diceText = dice.map((value) => ["⚀","⚁","⚂","⚃","⚄","⚅"][value - 1]).join(" ");
  if (result.won) {
    await db.prepare("UPDATE users SET balance = balance + ? WHERE telegram_id = ?")
      .bind(result.reward, userId).run();
    const balance = await db.prepare("SELECT balance FROM users WHERE telegram_id = ?")
      .bind(userId).first();
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      "🎲 <b>КУБЫ GAMEbro</b>\n━━━━━━━━━━━━━━━━\n" +
      diceText + " = <b>" + result.total + "</b>\n\n" +
      "🎉 <b>Победа!</b> Начислено: <b>+" + result.reward + "🌀</b>\n" +
      "💰 Баланс: <b>" + formatNumber(balance?.balance || 0) + "🌀</b>\n" +
      "⏳ Следующий бросок через 60 секунд.");
  } else {
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      "🎲 <b>КУБЫ GAMEbro</b>\n━━━━━━━━━━━━━━━━\n" +
      diceText + " = <b>" + result.total + "</b>\n\n" +
      "Победа начинается с суммы 13. В этот раз не получилось.\n" +
      "🛡 Очки не списаны — игра бесплатная.\n" +
      "⏳ Следующий бросок через 60 секунд.");
  }
  return true;
}

function randomDie() {
  return randomInt(1, 6);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("ru-RU");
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
