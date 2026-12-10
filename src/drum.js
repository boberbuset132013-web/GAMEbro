export const DRUM_MIN_STAKE = 200;
export const DRUM_MAX_STAKE = 1000;
export const DRUM_QUICK_STAKES = Object.freeze([200, 400, 600, 800, 1000]);
export const DRUM_COOLDOWN_SECONDS = 30;

// Weights total 100,000. Expected gross payout: 70% of the stake.
export const DRUM_OUTCOMES = Object.freeze([
  Object.freeze({ multiplier: 0, label: "✖", weight: 75000 }),
  Object.freeze({ multiplier: 2, label: "×2", weight: 15000 }),
  Object.freeze({ multiplier: 3, label: "×3", weight: 5000 }),
  Object.freeze({ multiplier: 4, label: "×4", weight: 2500 }),
  Object.freeze({ multiplier: 5, label: "×5", weight: 1200 }),
  Object.freeze({ multiplier: 6, label: "×6", weight: 700 }),
  Object.freeze({ multiplier: 7, label: "×7", weight: 350 }),
  Object.freeze({ multiplier: 8, label: "×8", weight: 150 }),
  Object.freeze({ multiplier: 9, label: "×9", weight: 70 }),
  Object.freeze({ multiplier: 10, label: "×10", weight: 30 }),
  Object.freeze({ multiplier: 11, label: "×11", weight: 15 }),
  Object.freeze({ multiplier: 12, label: "×12", weight: 5 }),
]);
export const DRUM_TOTAL_WEIGHT = DRUM_OUTCOMES.reduce((sum, item) => sum + item.weight, 0);

export function isDrumMessage(text) {
  return /^(?:барабан|drum)(?:\\s+.*)?$/i.test(String(text || "").trim());
}

export function validateDrumStake(value) {
  const stake = Number(value);
  return Number.isSafeInteger(stake) && stake >= DRUM_MIN_STAKE && stake <= DRUM_MAX_STAKE;
}

export function resolveDrumRoll(randomValue) {
  if (typeof randomValue !== "number" || randomValue < 0 || randomValue >= 1) {
    throw new RangeError("randomValue must be in [0,1).");
  }
  let cursor = randomValue * DRUM_TOTAL_WEIGHT;
  for (const outcome of DRUM_OUTCOMES) {
    cursor -= outcome.weight;
    if (cursor < 0) return outcome;
  }
  return DRUM_OUTCOMES[DRUM_OUTCOMES.length - 1];
}

export async function handleDrumMessage(message, env) {
  if (!isDrumMessage(message?.text)) return false;
  const chatId = message?.chat?.id;
  const userId = String(message?.from?.id || "");
  if (!chatId || !userId) return true;
  if (message.chat.type !== "private") {
    await sendMessage(env.BOT_TOKEN, chatId, "🎯 Барабан доступен только в личном чате с GAMEbro.");
    return true;
  }

  const match = String(message.text || "").trim().match(/^(?:барабан|drum)(?:\\s+(.*))?$/i);
  const rawStake = match?.[1]?.trim();
  if (rawStake) {
    if (!/^\\d+$/.test(rawStake) || !validateDrumStake(rawStake)) {
      await sendMessage(env.BOT_TOKEN, chatId,
        "❌ Ставка должна быть целым числом от 200 до 1 000🌀. Пример: <code>барабан 500</code>.");
      return true;
    }
    const result = await playDrum(env, userId, Number(rawStake));
    await sendMessage(env.BOT_TOKEN, chatId, result.text, drumKeyboard(userId));
    return true;
  }

  await sendMessage(env.BOT_TOKEN, chatId, drumIntro(), drumKeyboard(userId));
  return true;
}

export async function handleDrumCallback(query, env) {
  const match = String(query?.data || "").match(/^gd:(\\d{1,20}):(\\d{3,4})$/);
  if (!match) return false;
  const [, ownerId, rawStake] = match;
  if (String(query.from?.id || "") !== ownerId) {
    query._gamebroCallbackAnswered = true;
    await answerCallback(env.BOT_TOKEN, query.id, "Это не твой барабан.", true);
    return true;
  }
  query._gamebroCallbackAnswered = true;
  await answerCallback(env.BOT_TOKEN, query.id, "Запускаю барабан…");
  const chat = query.message?.chat;
  if (!chat?.id) return true;
  if (chat.type !== "private") {
    await editMessage(env.BOT_TOKEN, chat.id, query.message.message_id,
      "🎯 Барабан доступен только в личном чате с GAMEbro.", { reply_markup: { inline_keyboard: [] } });
    return true;
  }
  const stake = Number(rawStake);
  if (!validateDrumStake(stake)) {
    await editMessage(env.BOT_TOKEN, chat.id, query.message.message_id,
      "❌ Ставка должна быть от 200 до 1 000🌀.", drumKeyboard(ownerId));
    return true;
  }
  const result = await playDrum(env, ownerId, stake);
  await editMessage(env.BOT_TOKEN, chat.id, query.message.message_id, result.text, drumKeyboard(ownerId));
  return true;
}

async function playDrum(env, userId, stake) {
  const db = env.shop_db;
  const now = Math.floor(Date.now() / 1000);
  const reservationUntil = now + 5;
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS drum_sessions (" +
    "telegram_id TEXT PRIMARY KEY, blocked_until INTEGER NOT NULL DEFAULT 0, " +
    "last_played_at INTEGER NOT NULL DEFAULT 0, last_result TEXT NOT NULL DEFAULT '', " +
    "last_stake INTEGER NOT NULL DEFAULT 0, last_multiplier INTEGER NOT NULL DEFAULT 0)"
  ).run();
  await db.prepare(
    "INSERT OR IGNORE INTO drum_sessions (telegram_id,blocked_until,last_played_at,last_result,last_stake,last_multiplier) " +
    "VALUES (?,0,0,'',0,0)"
  ).bind(userId).run();

  const reserved = await db.prepare(
    "UPDATE drum_sessions SET blocked_until=? WHERE telegram_id=? AND blocked_until<=?"
  ).bind(reservationUntil, userId, now).run();
  if (!Number(reserved.meta?.changes || 0)) {
    const row = await db.prepare("SELECT blocked_until FROM drum_sessions WHERE telegram_id=?")
      .bind(userId).first();
    const remaining = Math.max(1, Number(row?.blocked_until || now) - now);
    return { text: "⏳ Барабан пока перезаряжается. Попробуй через <b>" + remaining + " сек.</b>" };
  }

  const outcome = resolveDrumRoll(Math.random());
  const payout = stake * outcome.multiplier;
  const nextAvailable = now + DRUM_COOLDOWN_SECONDS;
  const updates = await db.batch([
    db.prepare(
      "UPDATE users SET balance=balance-?+? WHERE telegram_id=? AND balance>=?"
    ).bind(stake, payout, userId, stake),
    db.prepare(
      "UPDATE drum_sessions SET blocked_until=?,last_played_at=?,last_result=?,last_stake=?,last_multiplier=? " +
      "WHERE telegram_id=? AND blocked_until=? AND changes()>0"
    ).bind(nextAvailable, now, outcome.multiplier === 0 ? "loss" : "win", stake, outcome.multiplier, userId, reservationUntil),
  ]);

  if (!Number(updates[0]?.meta?.changes || 0)) {
    await db.prepare("UPDATE drum_sessions SET blocked_until=0 WHERE telegram_id=? AND blocked_until=?")
      .bind(userId, reservationUntil).run();
    const player = await db.prepare("SELECT balance FROM users WHERE telegram_id=?").bind(userId).first();
    return {
      text: "❌ Не хватает очков. Ставка: <b>" + formatNumber(stake) +
        "🌀</b>. Твой баланс: <b>" + formatNumber(player?.balance || 0) + "🌀</b>. Попробуй выбрать меньшую ставку.",
    };
  }
  if (!Number(updates[1]?.meta?.changes || 0)) {
    throw new Error("Drum session reservation was lost after the balance update.");
  }

  const player = await db.prepare("SELECT balance FROM users WHERE telegram_id=?").bind(userId).first();
  const resultText = outcome.multiplier === 0
    ? "🎯 <b>БАРАБАН GAMEbro</b>\\n\\n✖ Выпало поражение. Ставка потеряна: <b>−" +
      formatNumber(stake) + "🌀</b>."
    : "🎯 <b>БАРАБАН GAMEbro</b>\\n\\n🎉 Выпало <b>" + outcome.label + "</b>!\\n" +
      "💰 Выплата: <b>+" + formatNumber(payout) + "🌀</b>\\n" +
      "📈 Чистый результат: <b>+" + formatNumber(payout - stake) + "🌀</b>.";
  return {
    text: resultText + "\\n\\n💳 Ставка: <b>" + formatNumber(stake) + "🌀</b>" +
      "\\n💰 Баланс: <b>" + formatNumber(player?.balance || 0) + "🌀</b>" +
      "\\n⏳ Следующий запуск через " + DRUM_COOLDOWN_SECONDS + " сек.",
  };
}

function drumIntro() {
  const rows = DRUM_OUTCOMES.slice(1).map((item) => item.label).join(" · ");
  return "🎯 <b>БАРАБАН GAMEbro</b>\\n\\n" +
    "Выбери ставку от <b>200 до 1 000🌀</b>.\\n" +
    "✖ — ставка теряется. Множитель ×2–×12 выплачивает ставку, умноженную на выпавшее значение.\\n" +
    "Чем выше множитель, тем реже он выпадает.\\n\\n" +
    "Множители: " + rows + "\\n" +
    "Перезарядка: " + DRUM_COOLDOWN_SECONDS + " сек.";
}

function drumKeyboard(userId) {
  const rows = [
    DRUM_QUICK_STAKES.slice(0, 3),
    DRUM_QUICK_STAKES.slice(3),
  ].map((stakes) => stakes.map((stake) => ({
    text: formatNumber(stake) + "🌀",
    callback_data: "gd:" + userId + ":" + stake,
  })));
  rows.push([{ text: "⬅️ Игры", callback_data: "gm:" + userId + ":games" }]);
  return { reply_markup: { inline_keyboard: rows } };
}

async function answerCallback(token, callbackId, text = "", alert = false) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/answerCallbackQuery", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ callback_query_id: callbackId, text: String(text).slice(0, 190), show_alert: Boolean(alert) }),
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true) throw new Error("Telegram answerCallbackQuery failed: " + (result?.description || response.status));
}

async function sendMessage(token, chatId, text, extra = {}) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra }),
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true) throw new Error("Telegram sendMessage failed: " + (result?.description || response.status));
  return result.result;
}

async function editMessage(token, chatId, messageId, text, extra = {}) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/editMessageText", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, message_id: Number(messageId), text, parse_mode: "HTML", disable_web_page_preview: true, ...extra }),
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true) {
    if (String(result?.description || "").toLowerCase().includes("message is not modified")) return null;
    throw new Error("Telegram editMessageText failed: " + (result?.description || response.status));
  }
  return result.result;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("ru-RU");
}
