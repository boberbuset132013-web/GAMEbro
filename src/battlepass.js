export const BATTLE_PASS_OPENS_AT = Date.parse("2026-12-14T14:30:00.000Z");

export const BATTLE_PASS_TASKS = Object.freeze([
  { id: "work_once", title: "Выполни одну работу", event: "work", goal: 1, reward: 100 },
  { id: "work_three", title: "Выполни 3 работы", event: "work", goal: 3, reward: 175 },
  { id: "work_points", title: "Заработай 500 очков работой", event: "work_points", goal: 500, reward: 200 },
  { id: "game_once", title: "Сыграй в любую игру", event: "game", goal: 1, reward: 100 },
  { id: "game_three", title: "Соверши 3 действия в играх", event: "game", goal: 3, reward: 175 },
  { id: "game_five", title: "Соверши 5 действий в играх", event: "game", goal: 5, reward: 250 },
  { id: "fish_once", title: "Займись рыбалкой", event: "fish", goal: 1, reward: 125 },
  { id: "fish_three", title: "Сделай 3 действия на рыбалке", event: "fish", goal: 3, reward: 200 },
  { id: "mine_once", title: "Отправься в шахту", event: "mine", goal: 1, reward: 125 },
  { id: "mine_three", title: "Соверши 3 действия в шахте", event: "mine", goal: 3, reward: 200 },
  { id: "duel_once", title: "Начни дуэль", event: "duel", goal: 1, reward: 150 },
  { id: "use_item", title: "Используй любой предмет", event: "use_item", goal: 1, reward: 125 },
  { id: "profile", title: "Открой свой профиль", event: "profile", goal: 1, reward: 60 },
  { id: "shop", title: "Загляни в магазин", event: "shop", goal: 1, reward: 60 },
  { id: "inventory", title: "Открой инвентарь", event: "inventory", goal: 1, reward: 60 },
]);

const TASKS_BY_ID = new Map(BATTLE_PASS_TASKS.map((task) => [task.id, task]));
const schemaInitialization = new WeakMap();

export function getBattlePassCountdown(now = Date.now()) {
  const remainingMs = Math.max(0, BATTLE_PASS_OPENS_AT - Number(now));
  const totalSeconds = Math.floor(remainingMs / 1000);
  return {
    remainingMs,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    opened: remainingMs === 0,
  };
}

export function getBattlePassCost(slot) {
  const cell = Number(slot);
  if (!Number.isInteger(cell) || cell < 1 || cell > 30) return null;
  if (cell <= 5) return 100;
  if (cell <= 10) return 250;
  if (cell <= 20) return 500;
  if (cell <= 25) return 900;
  return 1250;
}

export function getBattlePassReward(slot) {
  const cell = Number(slot);
  if (!Number.isInteger(cell) || cell < 1 || cell > 30) return null;
  if (cell === 10) return { type: "item", item: "battlepass_bag", title: "🎁 Мешок с подарками" };
  if (cell === 20) return { type: "item", item: "battlepass_icicle", title: "🧊 Сосулька · 10 использований" };
  if (cell === 25) return { type: "item", item: "battlepass_dimentor_cookies", title: "🍪 Имбирные печеньки Диментора" };
  if (cell === 30) return { type: "vip", days: 7, title: "👑 VIP на 7 дней" };
  // Основной цикл наград: 3 ячейки с очками, затем 1 ячейка с голдой.
  // Особые награды на контрольных ячейках выше имеют приоритет.
  if (cell % 4 === 0) {
    const bits = (Math.floor(cell / 4) % 2 === 0) ? 2 : 1;
    const gold = (bits / 10).toLocaleString("ru-RU");
    return { type: "gold", bits, title: "💠 " + gold + " голды" };
  }
  return { type: "points", amount: 100 + cell * 40, title: "🌀 +" + (100 + cell * 40) + " очков" };
}

export function createBattlePassTaskSet(previousIds = [], random = Math.random) {
  const excluded = new Set(previousIds);
  let pool = BATTLE_PASS_TASKS.filter((task) => !excluded.has(task.id));
  if (pool.length < 3) pool = [...BATTLE_PASS_TASKS];
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const target = Math.min(index, Math.floor(random() * (index + 1)));
    [pool[index], pool[target]] = [pool[target], pool[index]];
  }
  return pool.slice(0, 3).map((task) => ({ id: task.id, progress: 0, done: false }));
}

export function buildBattlePassMessage(now = Date.now()) {
  const countdown = getBattlePassCountdown(now);
  const dateLine = "🗓 Открытие: <b>14 декабря 2026 года, 17:30 (МСК)</b>";
  const slotsLine = "🎁 В боевом пропуске <b>30 ячеек</b>. За работу начисляется +50❄.";
  if (countdown.opened) {
    return "🎄 <b>БОЕВОЙ ПРОПУСК GAMEbro</b>\n\n" + dateLine + "\n" + slotsLine;
  }
  return "🎄 <b>БОЕВОЙ ПРОПУСК GAMEbro</b>\n\n⏳ До открытия осталось: <b>" +
    countdown.days + " д. " + countdown.hours + " ч. " + countdown.minutes + " мин. " + countdown.seconds + " сек.</b>\n" +
    dateLine + "\n" + slotsLine + "\n\nНаграды и задания уже подготовлены. Открытие будет автоматически по таймеру.";
}

export async function ensureBattlePassSchema(db) {
  let pending = schemaInitialization.get(db);
  if (!pending) {
    pending = initializeBattlePassSchema(db);
    schemaInitialization.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    schemaInitialization.delete(db);
    throw error;
  }
}

async function initializeBattlePassSchema(db) {
  for (const [name, definition] of [
    ["pass_bag_until", "INTEGER NOT NULL DEFAULT 0"],
    ["pass_bag_start_slot", "INTEGER NOT NULL DEFAULT 0"],
    ["pass_bag_end_slot", "INTEGER NOT NULL DEFAULT 0"],
    ["pass_next_work_bonus", "INTEGER NOT NULL DEFAULT 0"],
    ["pass_next_work_multiplier", "REAL NOT NULL DEFAULT 1"],
    ["pass_luck_until", "INTEGER NOT NULL DEFAULT 0"],
    ["pass_luck_percent", "INTEGER NOT NULL DEFAULT 0"],
  ]) {
    const info = await db.prepare("PRAGMA table_info(users)").all();
    const columns = new Set((info.results || []).map((column) => column.name));
    if (!columns.has(name)) await db.prepare("ALTER TABLE users ADD COLUMN " + name + " " + definition).run();
  }

  await db.prepare(
    "CREATE TABLE IF NOT EXISTS battle_pass_progress (" +
    "telegram_id TEXT PRIMARY KEY, snowflakes INTEGER NOT NULL DEFAULT 0, " +
    "tasks_json TEXT NOT NULL DEFAULT '[]', updated_at INTEGER NOT NULL DEFAULT 0)",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS battle_pass_claims (" +
    "telegram_id TEXT NOT NULL, slot INTEGER NOT NULL, claimed_at INTEGER NOT NULL, " +
    "PRIMARY KEY (telegram_id, slot))",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS battle_pass_gifts (" +
    "gift_id INTEGER PRIMARY KEY AUTOINCREMENT, telegram_id TEXT NOT NULL, " +
    "items_json TEXT NOT NULL, created_at INTEGER NOT NULL)",
  ).run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_battle_pass_gifts_user ON battle_pass_gifts(telegram_id, gift_id)").run();
}

async function ensureProgress(db, userId, now = Date.now()) {
  const id = String(userId);
  await db.prepare(
    "INSERT OR IGNORE INTO battle_pass_progress (telegram_id, snowflakes, tasks_json, updated_at) VALUES (?, 0, '[]', ?)",
  ).bind(id, Math.floor(now / 1000)).run();
  let row = await db.prepare(
    "SELECT snowflakes, tasks_json FROM battle_pass_progress WHERE telegram_id = ?",
  ).bind(id).first();
  let tasks = parseTasks(row?.tasks_json);
  if (tasks.length !== 3) {
    tasks = createBattlePassTaskSet();
    await db.prepare(
      "UPDATE battle_pass_progress SET tasks_json = ?, updated_at = ? WHERE telegram_id = ?",
    ).bind(JSON.stringify(tasks), Math.floor(now / 1000), id).run();
    row = await db.prepare(
      "SELECT snowflakes, tasks_json FROM battle_pass_progress WHERE telegram_id = ?",
    ).bind(id).first();
  }
  return { snowflakes: Number(row?.snowflakes || 0), tasks: parseTasks(row?.tasks_json) };
}

function parseTasks(value) {
  try {
    const tasks = JSON.parse(String(value || "[]"));
    return Array.isArray(tasks) ? tasks.filter((task) => TASKS_BY_ID.has(task?.id)) : [];
  } catch {
    return [];
  }
}

export async function addBattlePassSnowflakes(db, userId, amount = 50, now = Date.now()) {
  if (Number(now) < BATTLE_PASS_OPENS_AT) return false;
  await ensureBattlePassSchema(db);
  await ensureProgress(db, userId, now);
  await db.prepare(
    "UPDATE battle_pass_progress SET snowflakes = snowflakes + ?, updated_at = ? WHERE telegram_id = ?",
  ).bind(Math.max(0, Math.trunc(Number(amount) || 0)), Math.floor(now / 1000), String(userId)).run();
  return true;
}

export async function recordBattlePassActivity(db, userId, event, amount = 1, now = Date.now()) {
  return await recordBattlePassActivities(db, userId, [{ event, amount }], now);
}

export async function recordBattlePassActivities(db, userId, activities, now = Date.now()) {
  if (Number(now) < BATTLE_PASS_OPENS_AT) return false;
  await ensureBattlePassSchema(db);
  const id = String(userId);
  const progress = await ensureProgress(db, id, now);
  const totals = new Map();
  for (const activity of activities || []) {
    const event = String(activity?.event || "");
    const amount = Math.max(0, Number(activity?.amount) || 0);
    totals.set(event, (totals.get(event) || 0) + amount);
  }
  let snowflakes = 0;
  const tasks = progress.tasks;
  for (const state of tasks) {
    if (state.done) continue;
    const definition = TASKS_BY_ID.get(state.id);
    if (!definition) continue;
    state.progress = Math.min(definition.goal, Number(state.progress || 0) + (totals.get(definition.event) || 0));
    if (state.progress >= definition.goal) {
      state.done = true;
      snowflakes += definition.reward;
    }
  }
  let nextTasks = tasks;
  if (tasks.length === 3 && tasks.every((task) => task.done)) {
    nextTasks = createBattlePassTaskSet(tasks.map((task) => task.id));
  }
  await db.prepare(
    "UPDATE battle_pass_progress SET snowflakes = snowflakes + ?, tasks_json = ?, updated_at = ? WHERE telegram_id = ?",
  ).bind(snowflakes, JSON.stringify(nextTasks), Math.floor(now / 1000), id).run();
  return snowflakes > 0;
}

export async function sendBattlePassView(env, chatId, userId, messageId = null, view = "pass", notice = "") {
  await ensureBattlePassSchema(env.shop_db);
  const id = String(userId);
  const data = await ensureProgress(env.shop_db, id);
  const now = Date.now();
  const beforeOpen = now < BATTLE_PASS_OPENS_AT;
  const [claimsResult, user] = await Promise.all([
    env.shop_db.prepare("SELECT slot FROM battle_pass_claims WHERE telegram_id = ? ORDER BY slot").bind(id).all(),
    env.shop_db.prepare("SELECT pass_bag_until, vip_until, vip_permanent FROM users WHERE telegram_id = ?").bind(id).first(),
  ]);
  const claims = new Set((claimsResult.results || []).map((row) => Number(row.slot)));
  const opened = claims.size;
  const nextSlot = opened + 1;
  const cost = getBattlePassCost(nextSlot);
  const nextProgress = cost ? Math.min(1, data.snowflakes / cost) : 1;
  const barFilled = Math.floor(nextProgress * 10);
  const bar = "▰".repeat(barFilled) + "▱".repeat(10 - barFilled);
  const vipUntil = Number(user?.vip_until || 0);
  const vipLine = Number(user?.vip_permanent || 0) === 1
    ? "👑 VIP: постоянно"
    : vipUntil > Math.floor(now / 1000) ? "👑 VIP до " + new Date(vipUntil * 1000).toLocaleDateString("ru-RU") : "👑 VIP: нет";

  let text = "";
  let keyboard = [];
  if (view === "tasks") {
    text = "📋 <b>ЗАДАНИЯ БОЕВОГО ПРОПУСКА</b>\n" +
      "━━━━━━━━━━━━━━━━━━━━\n\n" +
      "❄ Снежинки: <b>" + data.snowflakes.toLocaleString("ru-RU") + "</b>\n" +
      "Выполни все 3 задания — сразу появится следующая тройка.\n\n";
    for (const state of data.tasks) {
      const task = TASKS_BY_ID.get(state.id);
      const mark = state.done ? "✅" : "▫️";
      text += mark + " <b>" + escapeHtml(task.title) + "</b>\n" +
        "<code>" + Math.min(task.goal, Number(state.progress || 0)) + "/" + task.goal + "</code> · награда <b>+" + task.reward + "❄</b>\n\n";
    }
    text += "🔁 Можно заменить текущую тройку за <b>100🌀</b>.";
    keyboard = [
      [{ text: "🔁 Сменить задания (100🌀)", callback_data: "bp:" + id + ":reroll" }],
      [{ text: "🎄 К ячейкам пропуска", callback_data: "bp:" + id + ":view" }],
      [{ text: "⬅️ Главное меню", callback_data: "gm:" + id + ":home" }],
    ];
  } else {
    text = "🎄 <b>ЗИМНИЙ БОЕВОЙ ПРОПУСК GAMEbro</b>\n" +
      "━━━━━━━━━━━━━━━━━━━━\n" +
      "❄ Снежинки: <b>" + data.snowflakes.toLocaleString("ru-RU") + "</b>\n" +
      "🎁 Открыто ячеек: <b>" + opened + "/30</b>\n" +
      vipLine + "\n\n";
    if (beforeOpen) {
      const timer = getBattlePassCountdown(now);
      text += "⏳ Старт через <b>" + timer.days + " д. " + timer.hours + " ч. " + timer.minutes + " мин.</b> · 14 декабря, 17:30 МСК\n\n";
    } else if (cost) {
      text += "До следующей ячейки: <b>" + Math.max(0, cost - data.snowflakes) + "❄</b> из " + cost + "\n" +
        bar + " <b>" + Math.floor(nextProgress * 100) + "%</b>\n\n";
    } else {
      text += "🏆 <b>Все 30 ячеек открыты!</b>\n\n";
      text += bar + " 100%\n\n";
    }
    text += "Открывай ячейки по порядку. Награда выдаётся один раз.\n" +
      "🧤 Работа: +50❄\n" +
      "📋 Задания: выполни 3, чтобы получить новую тройку.\n\n" +
      "Особые награды: 10 — мешок на 15 дней · 20 — сосулька · 25 — печеньки Диментора · 30 — VIP на 7 дней.";
    for (let start = 0; start < 30; start += 5) {
      const row = [];
      for (let slot = start + 1; slot <= start + 5; slot += 1) {
        const reward = getBattlePassReward(slot);
        const mark = claims.has(slot) ? "✅" : beforeOpen ? "🔒" : slot === nextSlot && data.snowflakes >= (getBattlePassCost(slot) || Infinity) ? "❄" : "🔒";
        const suffix = reward?.type === "item" ? (slot === 10 ? "🎁" : slot === 20 ? "🧊" : "🍪") : reward?.type === "vip" ? "👑" : reward?.type === "gold" ? "💠" : "";
        row.push({ text: mark + suffix + slot, callback_data: "bp:" + id + ":slot:" + slot });
      }
      keyboard.push(row);
    }
    keyboard.push([{ text: "📋 Задания", callback_data: "bp:" + id + ":tasks" }, { text: "🔄 Обновить", callback_data: "bp:" + id + ":view" }]);
    keyboard.push([{ text: "⬅️ Главное меню", callback_data: "gm:" + id + ":home" }]);
  }

  if (notice) text = escapeHtml(notice) + "\n\n" + text;
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: keyboard },
  };
  if (messageId) {
    payload.message_id = messageId;
    try {
      await telegram(env.BOT_TOKEN, "editMessageText", payload);
      return;
    } catch (error) {
      if (!String(error?.message || "").includes("message is not modified")) throw error;
    }
  } else {
    await telegram(env.BOT_TOKEN, "sendMessage", payload);
  }
}

export async function handleBattlePassCallback(query, env) {
  const data = String(query?.data || "");
  if (!data.startsWith("bp:")) return false;
  const [, ownerId, action, argument] = data.split(":");
  query._gamebroCallbackAnswered = true;
  if (String(query.from?.id || "") !== ownerId) {
    await answerCallback(env.BOT_TOKEN, query.id, "Это не твое", true);
    return true;
  }
  const chatId = query.message?.chat?.id;
  const messageId = query.message?.message_id;
  if (!chatId || !messageId) {
    await answerCallback(env.BOT_TOKEN, query.id, "Не удалось открыть пропуск.", true);
    return true;
  }
  await answerCallback(env.BOT_TOKEN, query.id);
  await ensureBattlePassSchema(env.shop_db);
  const id = String(ownerId);
  let notice = "";
  let view = action === "tasks" ? "tasks" : "pass";

  if (action === "reroll") {
    if (Date.now() < BATTLE_PASS_OPENS_AT) {
      notice = "Задания откроются вместе с боевым пропуском.";
    } else {
      await ensureProgress(env.shop_db, id);
      const current = await env.shop_db.prepare("SELECT tasks_json FROM battle_pass_progress WHERE telegram_id = ?").bind(id).first();
      const currentTasks = parseTasks(current?.tasks_json);
      const next = createBattlePassTaskSet(currentTasks.map((task) => task.id));
      const payment = await env.shop_db.prepare(
        "UPDATE users SET balance = balance - 100 WHERE telegram_id = ? AND balance >= 100",
      ).bind(id).run();
      if (!Number(payment.meta?.changes || 0)) {
        notice = "Не хватает очков. Для смены заданий нужно 100🌀.";
      } else {
        await env.shop_db.prepare(
          "UPDATE battle_pass_progress SET tasks_json = ?, updated_at = ? WHERE telegram_id = ?",
        ).bind(JSON.stringify(next), Math.floor(Date.now() / 1000), id).run();
        notice = "Задания заменены. Списано 100🌀.";
      }
    }
    view = "tasks";
  } else if (action === "slot") {
    const slot = Number(argument);
    const result = await claimBattlePassSlot(env.shop_db, id, slot);
    notice = result.message;
    view = "pass";
  } else if (action !== "view" && action !== "tasks") {
    notice = "Неизвестное действие пропуска.";
  }

  await sendBattlePassView(env, chatId, id, messageId, view, notice);
  return true;
}

async function claimBattlePassSlot(db, userId, slot) {
  if (Date.now() < BATTLE_PASS_OPENS_AT) {
    return { ok: false, message: "⏳ Боевой пропуск ещё не открыт." };
  }
  const cost = getBattlePassCost(slot);
  const reward = getBattlePassReward(slot);
  if (!cost || !reward) return { ok: false, message: "Такой ячейки нет." };
  await ensureProgress(db, userId);
  const claims = await db.prepare("SELECT COUNT(*) AS total FROM battle_pass_claims WHERE telegram_id = ?").bind(userId).first();
  if (Number(claims?.total || 0) !== slot - 1) {
    return { ok: false, message: "🔒 Сначала открой предыдущую ячейку." };
  }
  const progress = await db.prepare("SELECT snowflakes FROM battle_pass_progress WHERE telegram_id = ?").bind(userId).first();
  if (Number(progress?.snowflakes || 0) < cost) {
    return { ok: false, message: "❄ Не хватает снежинок. Нужно " + cost + "❄." };
  }

  let inventorySlot = null;
  if (reward.type === "item") {
    inventorySlot = await findFreePassInventorySlot(db, userId);
    if (!inventorySlot) return { ok: false, message: "🎒 Нет свободного места в инвентаре. Освободи слот и повтори." };
  }
  const now = Math.floor(Date.now() / 1000);
  const statements = [
    db.prepare(
      "UPDATE battle_pass_progress SET snowflakes = snowflakes - ?, updated_at = ? " +
      "WHERE telegram_id = ? AND snowflakes >= ? AND NOT EXISTS (" +
      "SELECT 1 FROM battle_pass_claims WHERE telegram_id = ? AND slot = ?)",
    ).bind(cost, now, userId, cost, userId, slot),
    db.prepare(
      "INSERT INTO battle_pass_claims (telegram_id, slot, claimed_at) SELECT ?, ?, ? WHERE changes() > 0",
    ).bind(userId, slot, now),
  ];
  if (reward.type === "points") {
    statements.push(db.prepare("UPDATE users SET balance = balance + ? WHERE telegram_id = ? AND changes() > 0")
      .bind(reward.amount, userId));
  } else if (reward.type === "gold") {
    statements.push(db.prepare(
      "UPDATE users SET gold_bits = gold_bits + ?, gold = (gold_bits + ?) / 10.0 WHERE telegram_id = ? AND changes() > 0",
    ).bind(reward.bits, reward.bits, userId));
  } else if (reward.type === "item") {
    statements.push(db.prepare(
      "INSERT INTO inventory (telegram_id, slot, item_id, uses_left) SELECT ?, ?, ?, ? WHERE changes() > 0",
    ).bind(userId, inventorySlot, reward.item, reward.item === "battlepass_icicle" ? 10 : null));
  } else if (reward.type === "vip") {
    statements.push(db.prepare(
      "UPDATE users SET vip_until = MAX(vip_until, ?) + ? WHERE telegram_id = ? AND changes() > 0",
    ).bind(now, reward.days * 86400, userId));
  }
  const result = await db.batch(statements);
  if (!Number(result[1]?.meta?.changes || 0) || !Number(result[2]?.meta?.changes || 0)) {
    return { ok: false, message: "Не удалось открыть ячейку. Обнови пропуск и попробуй снова." };
  }
  return { ok: true, message: "✅ Ячейка " + slot + " открыта: " + reward.title + "." };
}

async function findFreePassInventorySlot(db, userId) {
  const user = await db.prepare(
    "SELECT vip_permanent, vip_until, backpack_until, pass_bag_until FROM users WHERE telegram_id = ?",
  ).bind(userId).first();
  const now = Math.floor(Date.now() / 1000);
  const capacity = 20 +
    (Number(user?.vip_permanent || 0) === 1 || Number(user?.vip_until || 0) > now ? 10 : 0) +
    (Number(user?.backpack_until || 0) > now ? 7 : 0) +
    (Number(user?.pass_bag_until || 0) > now ? 10 : 0);
  const rows = await db.prepare("SELECT slot FROM inventory WHERE telegram_id = ? ORDER BY slot").bind(userId).all();
  const occupied = new Set((rows.results || []).map((row) => Number(row.slot)));
  for (let slot = 1; slot <= capacity; slot += 1) if (!occupied.has(slot)) return slot;
  return null;
}

async function telegram(token, method, payload) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error("Telegram returned an unreadable response."); }
  if (!response.ok || result?.ok !== true) throw new Error("Telegram " + method + " failed: " + (result?.description || response.status));
  return result.result;
}

async function answerCallback(token, callbackId, text = "", alert = false) {
  await telegram(token, "answerCallbackQuery", {
    callback_query_id: callbackId,
    text: String(text).slice(0, 190),
    show_alert: Boolean(alert),
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}
