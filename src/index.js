const WORK_COOLDOWN_MS = 30 * 60 * 1000;
const WORK_REWARD_MIN = 120;
const WORK_REWARD_MAX = 300;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return Response.json({ ok: true, bot: "GAMEbro", commands: ["работать", "фарма", "профиль", "мой профиль"] });
    }
    if (request.method !== "POST" || url.pathname !== "/telegram") return new Response("Not found", { status: 404 });
    if (!env.BOT_TOKEN || !env.shop_db) return new Response("Worker is not configured", { status: 500 });

    if (env.TELEGRAM_WEBHOOK_SECRET) {
      const supplied = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
      if (!constantTimeEqual(supplied, env.TELEGRAM_WEBHOOK_SECRET)) return new Response("Forbidden", { status: 403 });
    }

    let update;
    try { update = await request.json(); }
    catch { return new Response("Invalid JSON", { status: 400 }); }

    try { await handleUpdate(update, env); }
    catch (error) { console.error("Update processing failed:", error?.message || "unknown error"); }
    return new Response("OK");
  },
};

async function handleUpdate(update, env) {
  const message = update?.message;
  if (!message?.chat?.id || !message?.from?.id || typeof message.text !== "string") return;
  const command = normalizeCommand(message.text);
  if (!command) return;

  if (command !== "работать" && command !== "фарма" && command !== "профиль" && command !== "мой профиль") return;
  await ensureUser(env.shop_db, message.from);
  if (command === "работать" || command === "фарма") return handleWork(message, message.from, env);
  return handleProfile(message, message.from, env);
}

function normalizeCommand(raw) {
  return raw.trim().toLocaleLowerCase("ru-RU").replace(/^\//, "").replace(/@\w+$/, "").replace(/[.!?]+$/g, "").trim();
}

async function ensureUser(db, user) {
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ").slice(0, 100) || "Игрок";
  await db.prepare(
    "INSERT OR IGNORE INTO users (telegram_id, username, display_name, balance, gold, work_count) VALUES (?, ?, ?, 0, 0, 0)"
  ).bind(String(user.id), user.username || null, displayName).run();
  await db.prepare("UPDATE users SET username = ?, display_name = ? WHERE telegram_id = ?")
    .bind(user.username || null, displayName, String(user.id)).run();
}

async function handleWork(message, user, env) {
  const db = env.shop_db;
  const now = Date.now();
  const reward = randomInt(WORK_REWARD_MIN, WORK_REWARD_MAX);
  const result = await db.prepare(
    `UPDATE users
     SET balance = balance + ?, work_count = work_count + 1, last_work_at = ?
     WHERE telegram_id = ?
       AND (last_work_at IS NULL OR last_work_at <= ?)`
  ).bind(reward, now, String(user.id), now - WORK_COOLDOWN_MS).run();

  if (result.meta?.changes === 1) {
    const row = await db.prepare("SELECT balance FROM users WHERE telegram_id = ?").bind(String(user.id)).first();
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      `<b>Работа выполнена!</b>\nТы получил: <b>+${reward} 🌀</b>\nБаланс: <b>${Number(row.balance).toLocaleString("ru-RU")} 🌀</b>`);
    return;
  }

  const row = await db.prepare("SELECT last_work_at FROM users WHERE telegram_id = ?").bind(String(user.id)).first();
  const remaining = Math.max(1, WORK_COOLDOWN_MS - (now - Number(row?.last_work_at || now)));
  await sendMessage(env.BOT_TOKEN, message.chat.id,
    `Ты уже работал. Попробуй снова через <b>${formatDuration(remaining)}</b>.`);
}

async function handleProfile(message, user, env) {
  const row = await env.shop_db.prepare(
    "SELECT username, display_name, balance, gold, description, work_count FROM users WHERE telegram_id = ?"
  ).bind(String(user.id)).first();
  if (!row) return;

  const name = escapeHtml(row.display_name || "Игрок");
  const username = row.username ? "@" + escapeHtml(row.username) : "не указан";
  const description = row.description ? escapeHtml(row.description) : "Не задано";
  const profile =
    `<b>Профиль игрока</b>\nИмя: <b>${name}</b>\nUsername: ${username}\n\n` +
    `Баланс: <b>${Number(row.balance).toLocaleString("ru-RU")} 🌀</b>\n` +
    `Золото: <b>${Number(row.gold).toLocaleString("ru-RU")}</b>\n` +
    `Работ выполнено: <b>${Number(row.work_count)}</b>\n\nОписание: ${description}`;
  await sendMessage(env.BOT_TOKEN, message.chat.id, profile);
}

async function sendMessage(token, chatId, text) {
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  if (!response.ok) console.error("Telegram sendMessage failed:", response.status);
}

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function formatDuration(ms) {
  const seconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes > 0 ? `${minutes} мин. ${seconds % 60} сек.` : `${seconds} сек.`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
