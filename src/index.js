const WORK_COOLDOWN_MS = 30 * 60 * 1000;
const WORK_REWARD_MIN = 300;
const WORK_REWARD_MAX = 400;
const WORK_BONUS = 500;

const COMMANDS = [
  "работать", "фарма",
  "профиль", "мой профиль",
  "топ", "топ бота",
  "рулетка",
  "мой id", "id",
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return healthCheck(env);
    }

    if (request.method === "POST" && url.pathname === "/admin/setup-webhook") {
      return setupWebhook(request, env);
    }

    if (request.method !== "POST" || url.pathname !== "/telegram") {
      return new Response("Not found", { status: 404 });
    }

    if (!env.BOT_TOKEN || !env.shop_db) {
      console.error("Missing BOT_TOKEN secret or shop_db D1 binding.");
      return new Response("Worker is not configured", { status: 503 });
    }

    if (env.TELEGRAM_WEBHOOK_SECRET) {
      const supplied = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
      if (!constantTimeEqual(supplied, env.TELEGRAM_WEBHOOK_SECRET)) {
        return new Response("Forbidden", { status: 403 });
      }
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    try {
      await handleUpdate(update, env);
      return new Response("OK");
    } catch (error) {
      console.error("Telegram update failed:", error?.message || "Unknown error");
      return new Response("Temporary processing error", { status: 500 });
    }
  },
};

async function setupWebhook(request, env) {
  if (!env.BOT_TOKEN || !env.WEBHOOK_SETUP_KEY) {
    return Response.json(
      { ok: false, error: "Set BOT_TOKEN and WEBHOOK_SETUP_KEY in Worker secrets." },
      { status: 503 },
    );
  }

  const suppliedKey = request.headers.get("X-Setup-Key") || "";
  if (!constantTimeEqual(suppliedKey, env.WEBHOOK_SETUP_KEY)) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const webhookUrl = new URL("/telegram", request.url).toString();
  const webhookPayload = {
    url: webhookUrl,
    allowed_updates: ["message"],
    drop_pending_updates: false,
  };

  if (env.TELEGRAM_WEBHOOK_SECRET) {
    webhookPayload.secret_token = env.TELEGRAM_WEBHOOK_SECRET;
  }

  const telegramResponse = await fetch(
    "https://api.telegram.org/bot" + env.BOT_TOKEN + "/setWebhook",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(webhookPayload),
    },
  );

  let telegramResult;
  try {
    telegramResult = await telegramResponse.json();
  } catch {
    return Response.json(
      { ok: false, error: "Telegram returned an unreadable response." },
      { status: 502 },
    );
  }

  if (!telegramResponse.ok || telegramResult?.ok !== true) {
    console.error("Telegram setWebhook failed:", telegramResult?.description || telegramResponse.status);
    return Response.json(
      {
        ok: false,
        error: "Telegram rejected setWebhook.",
        description: telegramResult?.description || "Unknown Telegram API error",
      },
      { status: 502 },
    );
  }

  const infoResponse = await fetch(
    "https://api.telegram.org/bot" + env.BOT_TOKEN + "/getWebhookInfo",
  );

  let infoResult = null;
  try {
    infoResult = await infoResponse.json();
  } catch {
    // setWebhook has already succeeded; the info lookup is supplementary.
  }

  return Response.json({
    ok: true,
    webhookSet: true,
    url: infoResult?.result?.url || webhookUrl,
    pending_update_count: infoResult?.result?.pending_update_count ?? null,
    last_error_message: infoResult?.result?.last_error_message || null,
  });
}

async function healthCheck(env) {
  if (!env.shop_db) {
    return Response.json(
      { ok: false, bot: "GAMEbro", database: "not_configured" },
      { status: 503 },
    );
  }

  try {
    await ensureSchema(env.shop_db);
    const row = await env.shop_db.prepare("SELECT COUNT(*) AS total FROM users").first();
    return Response.json({
      ok: true,
      bot: "GAMEbro",
      database: "connected",
      usersTable: "ready",
      playerCount: Number(row?.total || 0),
      commands: COMMANDS,
    });
  } catch (error) {
    console.error("D1 health check failed:", error?.message || "Unknown error");
    return Response.json(
      {
        ok: false,
        bot: "GAMEbro",
        database: "not_ready",
        hint: "D1 binding shop_db is present, but the database query failed. Check Cloudflare D1 permissions and database status.",
      },
      { status: 503 },
    );
  }
}

async function ensureSchema(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS users (" +
      "telegram_id TEXT PRIMARY KEY, " +
      "username TEXT, " +
      "display_name TEXT NOT NULL DEFAULT 'Игрок', " +
      "balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0), " +
      "gold REAL NOT NULL DEFAULT 0 CHECK (gold >= 0), " +
      "equipped_item TEXT NOT NULL DEFAULT '', " +
      "description TEXT NOT NULL DEFAULT '', " +
      "work_count INTEGER NOT NULL DEFAULT 0 CHECK (work_count >= 0), " +
      "last_work_at INTEGER, " +
      "roulette_available_at INTEGER, " +
      "created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP" +
    ")",
  ).run();

  // Safe migration for players already stored in the old users table.
  const info = await db.prepare("PRAGMA table_info(users)").all();
  const existing = new Set((info.results || []).map((column) => column.name));
  const additions = [
    ["equipped_item", "TEXT NOT NULL DEFAULT ''"],
    ["description", "TEXT NOT NULL DEFAULT ''"],
    ["roulette_available_at", "INTEGER"],
  ];

  for (const [name, definition] of additions) {
    if (!existing.has(name)) {
      await db.prepare("ALTER TABLE users ADD COLUMN " + name + " " + definition).run();
    }
  }

  await db.prepare(
    "CREATE INDEX IF NOT EXISTS idx_users_balance ON users(balance DESC)",
  ).run();
}

async function handleUpdate(update, env) {
  const message = update?.message;
  if (!message?.chat?.id || !message?.from?.id || typeof message.text !== "string") {
    return;
  }

  const descriptionMatch = message.text.trim().match(/^\+описание\s+([\s\S]+)$/i);
  const command = normalizeCommand(message.text);
  if (!COMMANDS.includes(command) && !descriptionMatch) return;

  await ensureSchema(env.shop_db);
  await ensureUser(env.shop_db, message.from);

  if (descriptionMatch) {
    await handleDescription(message, message.from, env, descriptionMatch[1]);
    return;
  }

  if (command === "работать" || command === "фарма") {
    await handleWork(message, message.from, env);
    return;
  }

  if (command === "профиль" || command === "мой профиль") {
    await handleProfile(message, message.from, env);
    return;
  }

  if (command === "топ" || command === "топ бота") {
    await handleTop(message, env);
    return;
  }

  if (command === "рулетка") {
    await handleRoulette(message, message.from, env);
    return;
  }

  if (command === "мой id" || command === "id") {
    await sendMessage(env.BOT_TOKEN, message.chat.id, "🆔 Твой Telegram ID: <code>" + escapeHtml(String(message.from.id)) + "</code>");
  }
}

function normalizeCommand(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+/, "")
    .replace(/@\S+$/, "")
    .replace(/[.!?]+$/g, "")
    .trim();
}

async function ensureUser(db, user) {
  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(" ").slice(0, 100) || "Игрок";

  await db.prepare(
    "INSERT OR IGNORE INTO users (telegram_id, username, display_name, balance, gold, work_count) VALUES (?, ?, ?, 0, 0, 0)",
  )
    .bind(String(user.id), user.username || null, displayName)
    .run();

  await db.prepare(
    "UPDATE users SET username = ?, display_name = ? WHERE telegram_id = ?",
  )
    .bind(user.username || null, displayName, String(user.id))
    .run();
}

async function handleWork(message, user, env) {
  const db = env.shop_db;
  const now = Date.now();

  // Reserve the cooldown atomically so two simultaneous messages cannot pay twice.
  const reservation = await db.prepare(
    "UPDATE users SET last_work_at = ? WHERE telegram_id = ? " +
    "AND (last_work_at IS NULL OR last_work_at <= ?)",
  )
    .bind(now, String(user.id), now - WORK_COOLDOWN_MS)
    .run();

  if (Number(reservation.meta?.changes || 0) === 0) {
    const row = await db.prepare(
      "SELECT last_work_at FROM users WHERE telegram_id = ?",
    )
      .bind(String(user.id))
      .first();

    const lastWorkAt = Number(row?.last_work_at || now);
    const remaining = Math.max(1000, WORK_COOLDOWN_MS - (now - lastWorkAt));

    await sendMessage(
      env.BOT_TOKEN,
      message.chat.id,
      "⏳ Следующая работа будет доступна через <b>" + formatDuration(remaining) + "</b>.",
    );
    return;
  }

  const passed = randomInt(1, 100) <= 50;

  if (!passed) {
    await sendMessage(
      env.BOT_TOKEN,
      message.chat.id,
      "❌ <b>НЕЗАЧЁТ!</b>\n" +
        "В этот раз работа не засчитана. Награда не начислена.\n" +
        "⏳ Следующая попытка через <b>30 мин.</b>",
    );
    return;
  }

  const reward = randomInt(WORK_REWARD_MIN, WORK_REWARD_MAX);
  const bonus = WORK_BONUS;
  await db.prepare(
    "UPDATE users SET balance = balance + ?, work_count = work_count + 1 WHERE telegram_id = ?",
  )
    .bind(reward + bonus, String(user.id))
    .run();

  const row = await db.prepare(
    "SELECT balance FROM users WHERE telegram_id = ?",
  )
    .bind(String(user.id))
    .first();

  if (!row) throw new Error("Player row disappeared after work reward.");

  const duration = randomInt(30, 90);
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  await sendMessage(
    env.BOT_TOKEN,
    message.chat.id,
    "✅ <b>ЗАЧЁТ!</b> Через " + minutes + " мин " + seconds + " сек\n" +
      "💰 ВЫ заработали <b>" + formatNumber(reward) + "🌀</b>\n" +
      "🌕 +" + formatNumber(bonus) + "🌀\n" +
      "📊 Итого: <b>" + formatNumber(row.balance) + "🌀</b>",
  );
}

async function handleProfile(message, user, env) {
  const row = await env.shop_db.prepare(
    "SELECT display_name, balance, gold, equipped_item, description " +
    "FROM users WHERE telegram_id = ?",
  )
    .bind(String(user.id))
    .first();

  if (!row) throw new Error("Player profile was not found.");

  const isCreator = env.CREATOR_TELEGRAM_ID &&
    String(env.CREATOR_TELEGRAM_ID) === String(user.id);

  const role = isCreator ? "🎩 <b>Создатель бота</b>" : "🎮 <b>Игрок</b>";
  const equipped = row.equipped_item ? escapeHtml(row.equipped_item) : "—";
  const description = row.description
    ? escapeHtml(row.description)
    : "Описание не задано";
  const profile =
    "👤 <b>ТВОЙ ПРОФИЛЬ</b> 🎩\n\n" +
    role + "\n" +
    "💰 Баланс: <b>" + formatNumber(row.balance) + "🌀</b>\n" +
    "💠 Голд: <b>" + formatGold(row.gold) + "</b>\n" +
    "🏅 Экипировано: " + equipped + "\n\n" +
    "📝 <i>" + description + "</i>";

  await sendMessage(env.BOT_TOKEN, message.chat.id, profile);
}

async function handleDescription(message, user, env, rawDescription) {
  const description = rawDescription.trim().replace(/\s+/g, " ").slice(0, 200);
  if (!description) {
    await sendMessage(env.BOT_TOKEN, message.chat.id, "Использование: <code>+описание текст</code>");
    return;
  }

  await env.shop_db.prepare(
    "UPDATE users SET description = ? WHERE telegram_id = ?",
  )
    .bind(description, String(user.id))
    .run();

  await sendMessage(
    env.BOT_TOKEN,
    message.chat.id,
    "✅ Описание профиля обновлено.\n📝 " + escapeHtml(description),
  );
}

async function handleTop(message, env) {
  const result = await env.shop_db.prepare(
    "SELECT display_name, username, balance FROM users " +
    "ORDER BY balance DESC, work_count DESC, display_name COLLATE NOCASE ASC LIMIT 10",
  ).all();

  const players = result.results || [];
  if (players.length === 0) {
    await sendMessage(env.BOT_TOKEN, message.chat.id, "🏆 <b>ТОП ИГРОКОВ</b>\nПока игроков нет.");
    return;
  }

  const lines = players.map((player, index) => {
    const name = escapeHtml(player.display_name || "Игрок");
    const username = player.username ? " (@" + escapeHtml(player.username) + ")" : "";
    return (index + 1) + ". <b>" + name + "</b>" + username +
      " — " + formatNumber(player.balance) + "🌀";
  });

  await sendMessage(
    env.BOT_TOKEN,
    message.chat.id,
    "🏆 <b>ТОП ИГРОКОВ GAMEbro</b>\n\n" + lines.join("\n"),
  );
}

async function handleRoulette(message, user, env) {
  const now = Date.now();
  const passed = randomInt(1, 100) <= 50;
  const cooldownMs = passed ? 30 * 1000 : 5 * 60 * 1000;

  const reservation = await env.shop_db.prepare(
    "UPDATE users SET roulette_available_at = ? WHERE telegram_id = ? " +
    "AND (roulette_available_at IS NULL OR roulette_available_at <= ?)",
  )
    .bind(now + cooldownMs, String(user.id), now)
    .run();

  if (Number(reservation.meta?.changes || 0) === 0) {
    const row = await env.shop_db.prepare(
      "SELECT roulette_available_at FROM users WHERE telegram_id = ?",
    )
      .bind(String(user.id))
      .first();

    const remaining = Math.max(1000, Number(row?.roulette_available_at || now) - now);
    await sendMessage(
      env.BOT_TOKEN,
      message.chat.id,
      "⏳ Рулетка пока недоступна. Попробуй через <b>" + formatDuration(remaining) + "</b>.",
    );
    return;
  }

  if (passed) {
    await sendMessage(
      env.BOT_TOKEN,
      message.chat.id,
      "✅ <b>ТЕБЯ НЕ ЗАДЕЛО!</b>\n" +
        "На этот раз повезло. Следующая прокрутка через 30 секунд.\n" +
        "💰 Баланс не изменился.",
    );
    return;
  }

  await sendMessage(
    env.BOT_TOKEN,
    message.chat.id,
    "🧊 <b>НЕ ПОВЕЗЛО!</b>\n" +
      "Игровая заморозка: команда «рулетка» недоступна 5 минут.\n" +
      "💰 Баланс не изменился.",
  );
}

async function sendMessage(token, chatId, text) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Telegram returned an unreadable response.");
  }

  if (!response.ok || result?.ok !== true) {
    throw new Error("Telegram sendMessage failed: " + (result?.description || response.status));
  }
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("ru-RU");
}

function formatGold(value) {
  return Number(value || 0).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
}

function formatDuration(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return hours + " ч. " + minutes + " мин.";
  if (minutes > 0) return minutes + " мин. " + seconds + " сек.";
  return seconds + " сек.";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;

  let difference = 0;
  for (let i = 0; i < a.length; i += 1) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return difference === 0;
}
