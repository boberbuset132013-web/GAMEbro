import { ACHIEVEMENTS, ACHIEVEMENTS_BY_ID } from "./achievements.js";
import { ensureStoreSchema, getPlayerAIContext, handleStoreCallback, handleStoreMessage, isStoreMessage, redeemPromoReward, selectDailyPromoRewards, PROMO_REWARD_ITEMS, calculateWorkPromoChance } from "./store.js";
import { ensureDuelSchema, expireDuelSessions, handleDuelCallback, handleDuelMessage, isDuelMessage } from "./duels.js";
import { mainMenuKeyboard, normalizeLegacyCallbackData, chatAICallbackData, parseChatAICallback } from "./ui.js";
import { CHAT_AI_MODELS, CHAT_AI_PERSONAS, AUTO_CHAT_AI_MODEL, DEFAULT_CHAT_AI_MODEL, normalizeChatAIPersona, selectChatAIModels, buildGamebroSystemPrompt, buildPlayerStateFallback, asksAboutOwnPlayerState, sanitizeAIResponse, isReplyToBotMessage } from "./ai.js";
import { getGamebroKnowledge } from "./ai-guide.js";
import { clearChatAIMemory, getChatAIMemory } from "./ai-memory.js";
import { handleCubesMessage } from "./cubes.js";
import { handleRouletteMessage } from "./roulette.js";
import { handleFishingMessage, handleFishingCallback, isFishingMessage, getFishingProfileStats, processFishingBites } from "./fishing.js";
import { handleMinesweeperMessage, handleMinesweeperCallback, isMinesweeperMessage, expireMinesweeperGames } from "./minesweeper.js";
import { handleMineMessage, handleMineCallback, isMineMessage, processMineDrills } from "./mining.js";
import { BATTLE_PASS_OPENS_AT, addBattlePassSnowflakes, recordBattlePassActivity, recordBattlePassActivities, sendBattlePassView, handleBattlePassCallback } from "./battlepass.js";

const BOT_VERSION = "1.0.1";
const BOT_DESCRIPTION = "❄🎄GAMEbro — бот для веселья в чатах!🎄❄\n\n☕ Версия: 1.0.1\n\n📢 Официальный канал: https://t.me/GAMEbro_news";
const BOT_DESCRIPTION_LANGUAGES = Object.freeze(["ru", "en", "fr", "de"]);
const BOT_PROFILE_REPAIR_INTERVAL_MS = 60 * 1000;
const WEBHOOK_REPAIR_INTERVAL_MS = 60 * 1000;
const GROUP_MESSAGE_ACCESS_ERROR = "Telegram не разрешает читать все сообщения групп.";

export async function ensureTelegramGroupMessageAccess(token, fetchImpl = fetch) {
  if (!token || typeof fetchImpl !== "function") {
    return { checked: false, enabled: null, repaired: false, error: "BOT_TOKEN or fetch is unavailable." };
  }

  const callTelegram = async (method, payload) => {
    let response;
    try {
      response = await fetchImpl("https://api.telegram.org/bot" + token + "/" + method, {
        method: "POST",
        headers: { "content-type": "application/json" },
        ...(payload ? { body: JSON.stringify(payload) } : {}),
      });
    } catch (error) {
      return { ok: false, error: String(error?.message || "Telegram request failed").slice(0, 180) };
    }

    let result;
    try {
      result = await response.json();
    } catch {
      return { ok: false, error: "Telegram returned an unreadable response." };
    }

    if (!response.ok || result?.ok !== true) {
      return {
        ok: false,
        error: String(result?.description || ("Telegram " + method + " failed")).slice(0, 180),
      };
    }
    return { ok: true, result: result.result };
  };

  const current = await callTelegram("getMe");
  if (!current.ok) {
    return { checked: false, enabled: null, repaired: false, error: current.error };
  }
  if (current.result?.can_read_all_group_messages === true) {
    return { checked: true, enabled: true, repaired: false, error: null };
  }

  const settings = await callTelegram("setMySettings", { can_read_all_group_messages: true });
  if (!settings.ok) {
    return { checked: true, enabled: false, repaired: false, error: settings.error };
  }

  const verified = await callTelegram("getMe");
  if (!verified.ok) {
    return { checked: false, enabled: null, repaired: true, error: verified.error };
  }

  const enabled = verified.result?.can_read_all_group_messages === true;
  return {
    checked: true,
    enabled,
    repaired: enabled,
    error: enabled ? null : GROUP_MESSAGE_ACCESS_ERROR,
  };
}

const CANONICAL_WORKER_ORIGIN = "https://mybot.boberbuset132013.workers.dev";
let webhookRepairAt = 0;
let webhookRepairToken = "";
let webhookRepairPromise = null;
let botProfileRepairAt = 0;
let botProfileRepairPromise = null;
let botProfileRepairPromiseToken = "";
let botProfileRepairToken = "";
let botProfileRepairResult = null;
const CREATOR_USERNAME = "Spamton_BigShot_hahaha";
let cachedBotUsername = "";
let cachedBotId = "";
let cachedBotIdentityToken = "";
const WORK_COOLDOWN_MS = 30 * 60 * 1000;
const WORK_REWARD_MIN = 100;
const WORK_REWARD_MAX = 300;
const PROMO_SESSION_SECONDS = 5 * 60;
const DAILY_PROMO_HOUR = 9;
const schemaInitialization = new WeakMap();
const GROUP_START_ACTIONS = Object.freeze({
  menu: { command: "меню", purpose: "открыть главное меню" },
  work: { command: "работать", purpose: "получить игровые очки" },
  profile: { command: "профиль", purpose: "посмотреть свой профиль и баланс" },
  forget: { command: "стереть память", purpose: "удалить все свои воспоминания ИИ во всех чатах" },
  shop: { command: "магазин", purpose: "открыть магазин" },
  inventory: { command: "инвентарь", purpose: "посмотреть свои предметы" },
  remove_perk: { command: "снять перк", purpose: "снять экипированный перк" },
  promo: { command: "промокод", purpose: "ввести промокод" },
  daily: { command: "промокоды дня", purpose: "посмотреть ежедневные промокоды" },
  achievements: { command: "ачивки", purpose: "посмотреть список достижений" },
  my_achievements: { command: "мои ачивки", purpose: "посмотреть полученные достижения" },
  top: { command: "топ", purpose: "посмотреть рейтинг игроков" },
  duel: { command: "дуэль", purpose: "вызвать игрока на дуэль", note: "Отправь команду ответом на сообщение игрока." },
  duel_stats: { command: "дуэль стата", purpose: "посмотреть свою статистику дуэлей" },
  duel_top: { command: "топ дуэлей", purpose: "посмотреть рейтинг дуэлей этой группы" },
  duel_bot: { command: "дуэль на мечах", purpose: "сразиться с ботом", location: "в личном чате с GAMEbro" },
  transfer: { command: "передать очки 100", purpose: "передать очки игроку", note: "Ответь на сообщение игрока или укажи его @username." },
  description: { command: "+описание текст", purpose: "изменить описание профиля" },
  item: { command: "использовать предмет N", purpose: "использовать предмет из инвентаря" },
  mine: { command: "шахта", purpose: "добывать ресурсы, улучшать кирку, вагонетку и бур" },
  general: { command: "меню", purpose: "открыть главное меню" },
});

export const TELEGRAM_BOT_COMMANDS = Object.freeze([
  { command: "start", description: "Открыть GAMEbro" },
  { command: "battlepass", description: "Таймер открытия боевого пропуска" },
  { command: "help", description: "Все команды и подсказки" },
  { command: "menu", description: "Главное меню и разделы" },
  { command: "profile", description: "Баланс и статистика" },
  { command: "work", description: "Заработать игровые очки" },
  { command: "cubes", description: "Бросить кости" },
  { command: "fish", description: "Рыбалка и снасти" },
  { command: "mines", description: "Сапёр 9×9" },
  { command: "mine", description: "Шахта и добыча ресурсов" },
  { command: "top", description: "Рейтинг игроков" },
  { command: "achievements", description: "Список достижений" },
  { command: "creators", description: "Команда проекта" },
  { command: "shop", description: "Магазин и боксы" },
  { command: "inventory", description: "Мои предметы" },
  { command: "duel", description: "Вызвать игрока на дуэль" },
  { command: "description", description: "Изменить описание профиля" },
  { command: "ai_settings", description: "Настройки ИИ этой группы" },
  { command: "ai_on", description: "Включить ИИ группы" },
  { command: "ai_off", description: "Выключить ИИ группы" },
  { command: "search", description: "Найти информацию через ИИ" },
]);

const COMMANDS = [
  "/start", "start", "помощь", "бот команды", "команды", "меню",
  "работать", "фарма", "профиль", "мой профиль", "топ", "топ бота", "кубы", "кубики", "cubes", "рулетка", "рулет", "roulette", "fish",
  "рыбалка", "рыбачить", "порыбачить", "улов", "мой улов", "продать улов", "продать рыбу", "ящики", "мои ящики",
  "сапёр", "сапер", "mines", "minesweeper", "шахта", "в шахту", "моя шахта", "mine", "mining",
  "передать очки", "ачивки", "ачивка", "достижения", "мои ачивки", "мои достижения",
  "создатели", "создатель", "creators", "магазин", "инвентарь", "снять перк", "промокод", "промокоды дня",
  "батл пасс", "боевой пропуск", "battlepass", "оповещение",
  "дуэль", "дуэль на мечах", "дуэль стата", "дуэль статистика", "топ дуэлей", "дуэли",
  "настройка бота", "настройки бота", "настройка ии", "настройки ии", "стереть память",
  "включить ии", "выключить ии", "ai_settings", "ai_on", "ai_off",
];


export function summarizeTelegramUpdate(update) {
  const callback = update?.callback_query;
  if (callback) {
    return {
      updateType: "callback_query",
      chatType: String(callback.message?.chat?.type || "unknown"),
      command: "кнопка",
    };
  }

  const message = update?.message;
  if (!message) return { updateType: "other", chatType: "unknown", command: "прочее" };

  const rawText = String(message.text || "").trim();
  const normalized = normalizeCommand(rawText);
  const known = COMMANDS.includes(normalized) || isStoreMessage(rawText);
  return {
    updateType: "message",
    chatType: String(message.chat?.type || "unknown"),
    command: known ? normalized.slice(0, 64) : (rawText.startsWith("/") ? "slash-команда" : "обычный текст"),
  };
}

const webhookDiagnosticsSchema = new WeakMap();

async function ensureWebhookDiagnosticsSchema(db) {
  let pending = webhookDiagnosticsSchema.get(db);
  if (!pending) {
    pending = (async () => {
      await db.prepare(
        "CREATE TABLE IF NOT EXISTS webhook_diagnostics (" +
          "update_id TEXT PRIMARY KEY, update_type TEXT NOT NULL, chat_type TEXT NOT NULL, " +
          "command TEXT NOT NULL, outcome TEXT NOT NULL, error TEXT, " +
          "received_at INTEGER NOT NULL, updated_at INTEGER NOT NULL" +
        ")",
      ).run();
      await db.prepare("CREATE INDEX IF NOT EXISTS idx_webhook_diagnostics_updated ON webhook_diagnostics(updated_at DESC)").run();
    })();
    webhookDiagnosticsSchema.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    webhookDiagnosticsSchema.delete(db);
    throw error;
  }
}

async function recordWebhookDiagnostic(db, update, summary, outcome, error = null) {
  const updateId = update?.update_id;
  if (updateId === undefined || updateId === null) return;
  try {
    await ensureWebhookDiagnosticsSchema(db);
    const now = Math.floor(Date.now() / 1000);
    await db.prepare(
      "INSERT INTO webhook_diagnostics (update_id, update_type, chat_type, command, outcome, error, received_at, updated_at) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?) " +
      "ON CONFLICT(update_id) DO UPDATE SET outcome=excluded.outcome, error=excluded.error, updated_at=excluded.updated_at",
    ).bind(
      String(updateId), summary.updateType, summary.chatType, summary.command,
      outcome, error ? String(error).slice(0, 180) : null, now, now,
    ).run();
    await db.prepare(
      "DELETE FROM webhook_diagnostics WHERE updated_at < ? OR update_id NOT IN " +
      "(SELECT update_id FROM webhook_diagnostics ORDER BY updated_at DESC LIMIT 100)",
    ).bind(now - 3 * 86400).run();
  } catch (diagnosticError) {
    console.error("Webhook diagnostic write failed:", diagnosticError?.message || "Unknown error");
  }
}

async function sendWebhookDiagnostics(env, chatId) {
  const rows = await env.shop_db.prepare(
    "SELECT chat_type, command, outcome, error, updated_at FROM webhook_diagnostics ORDER BY updated_at DESC LIMIT 15",
  ).all();
  const labels = {
    private: "ЛС",
    group: "группа",
    supergroup: "супергруппа",
    channel: "канал",
    received: "получено",
    processed: "обработано",
    error: "ошибка",
  };
  const lines = (rows.results || []).map((row) => {
    const time = new Date(Number(row.updated_at || 0) * 1000)
      .toLocaleTimeString("ru-RU", { timeZone: "Europe/Moscow" });
    const chat = labels[row.chat_type] || row.chat_type || "чат";
    const status = labels[row.outcome] || row.outcome || "неизвестно";
    return time + " · " + chat + " · " + row.command + " · " + status +
      (row.error ? " (" + escapeHtml(String(row.error).slice(0, 100)) + ")" : "");
  });
  await sendMessage(
    env.BOT_TOKEN,
    chatId,
    "🛠 <b>ДИАГНОСТИКА ДОСТАВКИ</b>\n" +
      "Показываются последние 15 обновлений Telegram. Текст сообщений и ID пользователей не сохраняются.\n\n" +
      (lines.length ? lines.join("\n") : "Пока нет записей.") +
      "\n\nЕсли сообщения из группы здесь отсутствуют, Telegram не передал их Worker.",
  );
}

export default {
  async scheduled(event, env) {
    if (env.BOT_TOKEN) {
      const groupAccess = await ensureTelegramGroupMessageAccess(env.BOT_TOKEN);
      if (!groupAccess.enabled) {
        console.error("Telegram group-message access is not enabled:", groupAccess.error || "Verification failed");
      }
      try {
        await enforceTelegramBotProfile(env.BOT_TOKEN);
      } catch (error) {
        console.error("Scheduled Telegram profile protection failed:", error?.message || "Unknown error");
      }
    }
    await expireDuelSessions(env);
    if (env.shop_db && env.BOT_TOKEN) await expireMinesweeperGames(env);
    if (env.shop_db && env.BOT_TOKEN) {
      try { await processFishingBites(env); }
      catch (error) { console.error("Fishing bite scheduler failed:", error?.message || "Unknown error"); }
    }
    if (env.shop_db && env.BOT_TOKEN) {
      try { await processMineDrills(env.shop_db); }
      catch (error) { console.error("Mine drill scheduler failed:", error?.message || "Unknown error"); }
    }
    if (env.shop_db && env.BOT_TOKEN) {
      try {
        await ensureSchema(env.shop_db);
        await maybeGenerateDailyPromos(env);
        await maybeAnnounceBattlePassOpen(env);
      } catch (error) {
        console.error("Daily promo scheduler failed:", error?.message || "Unknown error");
      }
    }
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return healthCheck(env, url.origin);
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

    const diagnosticSummary = summarizeTelegramUpdate(update);
    await recordWebhookDiagnostic(env.shop_db, update, diagnosticSummary, "received");
    try {
      // Webhook settings are checked by /health or repaired explicitly.
      // Avoid a getWebhookInfo network request before every Telegram update.
      await handleUpdate(update, env);
      await recordWebhookDiagnostic(env.shop_db, update, diagnosticSummary, "processed");
      return new Response("OK");
    } catch (error) {
      await recordWebhookDiagnostic(env.shop_db, update, diagnosticSummary, "error", error?.message || "Unknown error");
      console.error("Telegram update failed:", error?.message || "Unknown error");
      return new Response("Temporary processing error", { status: 500 });
    }
  },
};

async function enforceTelegramBotProfile(token) {
  if (botProfileRepairToken !== token) {
    botProfileRepairToken = token;
    botProfileRepairAt = 0;
    botProfileRepairResult = null;
  }
  const now = Date.now();
  if (botProfileRepairPromise && botProfileRepairPromiseToken === token) {
    return botProfileRepairPromise;
  }
  if (botProfileRepairResult && now - botProfileRepairAt < BOT_PROFILE_REPAIR_INTERVAL_MS) {
    return botProfileRepairResult;
  }

  const pending = updateTelegramBotProfile(token);
  botProfileRepairPromise = pending;
  botProfileRepairPromiseToken = token;
  try {
    const result = await pending;
    if (botProfileRepairToken === token) {
      botProfileRepairResult = result;
      botProfileRepairAt = Date.now();
    }
    return result;
  } finally {
    if (botProfileRepairPromiseToken === token) {
      botProfileRepairPromise = null;
      botProfileRepairPromiseToken = "";
    }
  }
}

async function updateTelegramBotProfile(token) {
  const methods = [
    ["setMyDescription", BOT_DESCRIPTION, null],
    ["setMyShortDescription", BOT_DESCRIPTION, null],
    ...BOT_DESCRIPTION_LANGUAGES.flatMap((languageCode) => [
      ["setMyDescription", BOT_DESCRIPTION, languageCode],
      ["setMyShortDescription", BOT_DESCRIPTION, languageCode],
    ]),
  ];
  const results = [];
  for (const [method, value, languageCode] of methods) {
    const payload = method === "setMyDescription"
      ? { description: value }
      : { short_description: value };
    if (languageCode) payload.language_code = languageCode;
    try {
      const response = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      results.push({
        method,
        language: languageCode || "default",
        ok: response.ok && result?.ok === true,
        error: response.ok && result?.ok === true ? null : (result?.description || "Telegram rejected profile update"),
      });
    } catch (error) {
      results.push({
        method,
        language: languageCode || "default",
        ok: false,
        error: String(error?.message || "Telegram request failed").slice(0, 180),
      });
    }
  }
  try {
    const commandsResponse = await fetch("https://api.telegram.org/bot" + token + "/setMyCommands", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        commands: TELEGRAM_BOT_COMMANDS,
        scope: { type: "default" },
        language_code: "ru",
      }),
    });
    const commandsResult = await commandsResponse.json();
    results.push({
      method: "setMyCommands",
      language: "ru",
      ok: commandsResponse.ok && commandsResult?.ok === true,
      error: commandsResponse.ok && commandsResult?.ok === true ? null : (commandsResult?.description || "Telegram rejected command registration"),
    });
  } catch (error) {
    results.push({
      method: "setMyCommands",
      language: "ru",
      ok: false,
      error: String(error?.message || "Telegram command registration failed").slice(0, 180),
    });
  }
  const failed = results.filter((item) => !item.ok);
  return {
    ok: failed.length === 0,
    description: BOT_DESCRIPTION,
    protectedLanguages: ["default", ...BOT_DESCRIPTION_LANGUAGES],
    updated: results.length - failed.length,
    total: results.length,
    errors: failed,
  };
}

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

  const profile = await enforceTelegramBotProfile(env.BOT_TOKEN);
  const webhookUrl = new URL("/telegram", request.url).toString();
  const webhookPayload = {
    url: webhookUrl,
    allowed_updates: ["message", "callback_query"],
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

  let commandsSet = false;
  let commandsError = null;
  try {
    const commandsResponse = await fetch(
      "https://api.telegram.org/bot" + env.BOT_TOKEN + "/setMyCommands",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          commands: TELEGRAM_BOT_COMMANDS,
          scope: { type: "default" },
          language_code: "ru",
        }),
      },
    );
    const commandsResult = await commandsResponse.json();
    commandsSet = commandsResponse.ok && commandsResult?.ok === true;
    if (!commandsSet) commandsError = commandsResult?.description || "Telegram rejected setMyCommands.";
  } catch (error) {
    commandsError = String(error?.message || "Could not register Telegram commands.").slice(0, 180);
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
    commandsSet,
    commandsError,
    profile,
    registeredCommands: TELEGRAM_BOT_COMMANDS,
    url: infoResult?.result?.url || webhookUrl,
    pending_update_count: infoResult?.result?.pending_update_count ?? null,
    last_error_message: infoResult?.result?.last_error_message || null,
  });
}

async function healthCheck(env, workerOrigin) {
  const groupMessageAccess = env.BOT_TOKEN
    ? await ensureTelegramGroupMessageAccess(env.BOT_TOKEN)
    : { checked: false, enabled: null, repaired: false, error: "BOT_TOKEN is not configured" };
  const profile = env.BOT_TOKEN
    ? await enforceTelegramBotProfile(env.BOT_TOKEN)
    : { ok: false, error: "BOT_TOKEN is not configured" };
  let webhook = await getWebhookDiagnostics(env, workerOrigin);
  if (webhook.checked === true &&
      (!webhook.configured || webhook.urlMatchesWorker === false || webhook.callbackQueriesEnabled === false ||
       webhook.messageUpdatesEnabled === false)) {
    const repair = await repairTelegramWebhook(env, workerOrigin);
    webhook = await getWebhookDiagnostics(env, workerOrigin);
    webhook.repair = repair;
  }
  const buttons = getButtonDiagnostics(webhook);
  if (!env.shop_db) {
    return Response.json(
      { ok: false, bot: "GAMEbro", database: "not_configured", groupMessageAccess, webhook, buttons },
      { status: 503 },
    );
  }

  try {
    const row = await env.shop_db.prepare("SELECT COUNT(*) AS total FROM users").first();
    return Response.json({
      ok: true,
      bot: "GAMEbro",
      version: BOT_VERSION,
      database: "connected",
      usersTable: "ready",
      playerCount: Number(row?.total || 0),
      profile,
      groupMessageAccess,
      webhook,
      buttons,
      commands: COMMANDS,
    });
  } catch (error) {
    console.error("D1 health check failed:", error?.message || "Unknown error");
    return Response.json(
      {
        ok: false,
        bot: "GAMEbro",
        database: "not_ready",
        groupMessageAccess,
        webhook,
        buttons,
        hint: "D1 binding shop_db is present, but the database query failed. Check Cloudflare D1 permissions and database status.",
      },
      { status: 503 },
    );
  }
}

function getButtonDiagnostics(webhook) {
  const handlers = {
    callbackDispatcher: typeof dispatchCallbackQuery === "function",
    mainMenu: typeof handleMenuCallback === "function",
    store: typeof handleStoreCallback === "function",
    duels: typeof handleDuelCallback === "function",
    callbackAnswer: typeof answerMenuCallback === "function",
  };
  const handlersReady = Object.values(handlers).every(Boolean);
  const webhookReady = webhook?.checked === true &&
    webhook.configured === true &&
    webhook.urlMatchesWorker === true &&
    webhook.callbackQueriesEnabled === true &&
    !webhook.lastError;
  const status = !handlersReady
    ? "error"
    : webhook?.checked !== true
      ? "unknown"
      : webhookReady
        ? "ready"
        : "warning";

  const issues = [];
  if (!handlersReady) issues.push("Один или несколько обработчиков кнопок отсутствуют.");
  if (webhook?.checked !== true) issues.push("Не удалось проверить webhook Telegram.");
  else {
    if (!webhook.configured) issues.push("Webhook Telegram не настроен.");
    if (webhook.urlMatchesWorker === false) issues.push("Webhook указывает не на этот Worker.");
    if (webhook.callbackQueriesEnabled === false) issues.push("Telegram не отправляет callback_query.");
    if (webhook.lastError) issues.push("Telegram сообщает об ошибке доставки webhook.");
    if (Number(webhook.pendingUpdates || 0) > 0) issues.push("У Telegram есть ожидающие обновления.");
  }

  return {
    status,
    webhookDelivery: webhook?.checked === true
      ? (webhookReady ? "ready" : "problem")
      : "unknown",
    callbackRoute: handlers.callbackDispatcher,
    handlers,
    endToEndTest: "not_run",
    endToEndTestHint: "Для полной проверки нажми настоящую inline-кнопку в Telegram и проверь логи Worker.",
    issues,
  };
}

async function repairTelegramWebhook(env, workerOrigin) {
  if (!env.BOT_TOKEN) return { attempted: false, error: "BOT_TOKEN is not configured" };
  let origin;
  try { origin = new URL(workerOrigin); }
  catch { return { attempted: false, error: "Invalid Worker origin" }; }
  if (origin.origin !== CANONICAL_WORKER_ORIGIN) {
    return { attempted: false, error: "Automatic repair is restricted to the canonical GAMEbro Worker URL." };
  }

  const token = String(env.BOT_TOKEN);
  if (webhookRepairToken !== token) {
    webhookRepairToken = token;
    webhookRepairAt = 0;
    webhookRepairPromise = null;
  }
  if (webhookRepairPromise) return await webhookRepairPromise;
  if (Date.now() - webhookRepairAt < WEBHOOK_REPAIR_INTERVAL_MS) {
    return { attempted: false, reason: "repair cooldown" };
  }

  webhookRepairAt = Date.now();
  webhookRepairPromise = (async () => {
    const payload = {
      url: CANONICAL_WORKER_ORIGIN + "/telegram",
      allowed_updates: ["message", "callback_query"],
      drop_pending_updates: false,
    };
    if (env.TELEGRAM_WEBHOOK_SECRET) payload.secret_token = env.TELEGRAM_WEBHOOK_SECRET;

    try {
      const response = await fetch("https://api.telegram.org/bot" + token + "/setWebhook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      return response.ok && result?.ok === true
        ? { attempted: true, ok: true }
        : { attempted: true, ok: false, error: result?.description || "Telegram rejected setWebhook" };
    } catch (error) {
      return { attempted: true, ok: false, error: String(error?.message || "Telegram setWebhook failed").slice(0, 180) };
    } finally {
      webhookRepairPromise = null;
    }
  })();
  return await webhookRepairPromise;
}

async function getWebhookDiagnostics(env, workerOrigin) {
  if (!env.BOT_TOKEN) return { checked: false, reason: "BOT_TOKEN is not configured" };
  try {
    const response = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/getWebhookInfo");
    const payload = await response.json();
    if (!response.ok || payload?.ok !== true) {
      return { checked: false, reason: payload?.description || "Telegram getWebhookInfo failed" };
    }
    const info = payload.result || {};
    const allowed = Array.isArray(info.allowed_updates) ? info.allowed_updates : null;
    const expectedUrl = workerOrigin ? new URL("/telegram", workerOrigin).toString() : "";
    return {
      checked: true,
      configured: Boolean(info.url),
      urlMatchesWorker: expectedUrl ? info.url === expectedUrl : null,
      messageUpdatesEnabled: allowed ? allowed.includes("message") : true,
      callbackQueriesEnabled: allowed ? allowed.includes("callback_query") : true,
      allowedUpdates: allowed,
      pendingUpdates: Number(info.pending_update_count || 0),
      lastError: info.last_error_message || null,
      lastErrorDate: info.last_error_date || null,
    };
  } catch (error) {
    console.error("Webhook diagnostics failed:", error?.message || "Unknown error");
    return { checked: false, reason: "Could not read Telegram webhook status" };
  }
}

async function ensureSchema(db) {
  let pending = schemaInitialization.get(db);
  if (!pending) {
    pending = initializeSchema(db);
    schemaInitialization.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    schemaInitialization.delete(db);
    throw error;
  }
}

async function initializeSchema(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS users (" +
      "telegram_id TEXT PRIMARY KEY, " +
      "username TEXT, " +
      "display_name TEXT NOT NULL DEFAULT 'Игрок', " +
      "balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0), " +
      "gold REAL NOT NULL DEFAULT 0 CHECK (gold >= 0), " +
      "gold_bits INTEGER NOT NULL DEFAULT 0 CHECK (gold_bits >= 0), " +
      "equipped_item TEXT NOT NULL DEFAULT '', " +
      "description TEXT NOT NULL DEFAULT '', " +
      "work_count INTEGER NOT NULL DEFAULT 0 CHECK (work_count >= 0), " +
      "transfer_count INTEGER NOT NULL DEFAULT 0 CHECK (transfer_count >= 0), " +
      "login_streak INTEGER NOT NULL DEFAULT 0 CHECK (login_streak >= 0), " +
      "last_seen_day TEXT, " +
      "last_work_at INTEGER, " +
      "created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP" +
    ")",
  ).run();

  // Safe migration for players already stored in the old users table.
  const info = await db.prepare("PRAGMA table_info(users)").all();
  const existing = new Set((info.results || []).map((column) => column.name));
  const additions = [
    ["gold_bits", "INTEGER NOT NULL DEFAULT 0"],
    ["equipped_item", "TEXT NOT NULL DEFAULT ''"],
    ["description", "TEXT NOT NULL DEFAULT ''"],
    ["transfer_count", "INTEGER NOT NULL DEFAULT 0"],
    ["login_streak", "INTEGER NOT NULL DEFAULT 0"],
    ["last_seen_day", "TEXT"],
    ["work_multiplier_until", "INTEGER NOT NULL DEFAULT 0"],
    ["work_multiplier", "REAL NOT NULL DEFAULT 1"],
    ["beer_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["kfc_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["tea_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["coin_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["coin_bonus_percent", "REAL NOT NULL DEFAULT 0"],
    ["clover_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["laptop_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["dimentor_tea_until", "INTEGER NOT NULL DEFAULT 0"],
    ["pokofon_until", "INTEGER NOT NULL DEFAULT 0"],
    ["bad_luck_until", "INTEGER NOT NULL DEFAULT 0"],
    ["bad_luck_percent", "REAL NOT NULL DEFAULT 0"],
    ["promo_boost_until", "INTEGER NOT NULL DEFAULT 0"],
    ["heart_luck_until", "INTEGER NOT NULL DEFAULT 0"],
    ["kfc_promo_until", "INTEGER NOT NULL DEFAULT 0"],
    ["sandwich_promo_until", "INTEGER NOT NULL DEFAULT 0"],
    ["lemonade_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
  ];

  for (const [name, definition] of additions) {
    if (!existing.has(name)) {
      await db.prepare("ALTER TABLE users ADD COLUMN " + name + " " + definition).run();
    }
  }

  await db.prepare(
    "CREATE TABLE IF NOT EXISTS user_achievements (" +
      "telegram_id TEXT NOT NULL, achievement_id TEXT NOT NULL, " +
      "awarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, " +
      "PRIMARY KEY (telegram_id, achievement_id)" +
    ")",
  ).run();

  await db.prepare(
    "CREATE TABLE IF NOT EXISTS promo_codes (" +
      "code TEXT PRIMARY KEY, reward_item TEXT NOT NULL, position INTEGER NOT NULL DEFAULT 0, " +
      "expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, owner_user_id TEXT" +
    ")",
  ).run();
  const promoColumns = await db.prepare("PRAGMA table_info(promo_codes)").all();
  if (!(promoColumns.results || []).some((column) => column.name === "owner_user_id")) {
    await db.prepare("ALTER TABLE promo_codes ADD COLUMN owner_user_id TEXT").run();
  }
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS promo_redemptions (" +
      "code TEXT NOT NULL, telegram_id TEXT NOT NULL, redeemed_at INTEGER NOT NULL, " +
      "PRIMARY KEY (code, telegram_id)" +
    ")",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS promo_sessions (" +
      "telegram_id TEXT PRIMARY KEY, expires_at INTEGER NOT NULL" +
    ")",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS app_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS group_user_links (" +
      "chat_id TEXT NOT NULL, telegram_id TEXT NOT NULL, linked_at INTEGER NOT NULL, " +
      "PRIMARY KEY (chat_id, telegram_id))",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS known_chats (" +
      "chat_id TEXT PRIMARY KEY, chat_type TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', " +
      "active INTEGER NOT NULL DEFAULT 1, first_seen_at INTEGER NOT NULL, last_seen_at INTEGER NOT NULL)",
  ).run();
  const knownNow = Math.floor(Date.now() / 1000);
  await db.prepare(
    "INSERT OR IGNORE INTO known_chats (chat_id, chat_type, title, first_seen_at, last_seen_at) " +
    "SELECT telegram_id, 'private', display_name, ?, ? FROM users",
  ).bind(knownNow, knownNow).run();
  await db.prepare(
    "INSERT OR IGNORE INTO known_chats (chat_id, chat_type, title, first_seen_at, last_seen_at) " +
    "SELECT DISTINCT chat_id, 'group', '', ?, ? FROM group_user_links",
  ).bind(knownNow, knownNow).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS chat_ai_settings (" +
      "chat_id TEXT PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 0, " +
      "model_id TEXT NOT NULL DEFAULT '" + DEFAULT_CHAT_AI_MODEL + "', " +
      "agree_mode TEXT NOT NULL DEFAULT 'default', " +
      "persona TEXT NOT NULL DEFAULT 'default', proactive_enabled INTEGER NOT NULL DEFAULT 0, " +
      "proactive_message_count INTEGER NOT NULL DEFAULT 0, proactive_last_at INTEGER NOT NULL DEFAULT 0, " +
      "proactive_context TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0" +
    ")",
  ).run();
  await db.prepare(
    "INSERT OR IGNORE INTO known_chats (chat_id, chat_type, title, first_seen_at, last_seen_at) " +
    "SELECT chat_id, 'group', '', ?, ? FROM chat_ai_settings",
  ).bind(knownNow, knownNow).run();
  const aiSettingsInfo = await db.prepare("PRAGMA table_info(chat_ai_settings)").all();
  const aiSettingsColumns = new Set((aiSettingsInfo.results || []).map((column) => column.name));
  const aiSettingsAdditions = [
    ["persona", "TEXT NOT NULL DEFAULT 'default'"],
    ["proactive_enabled", "INTEGER NOT NULL DEFAULT 0"],
    ["proactive_message_count", "INTEGER NOT NULL DEFAULT 0"],
    ["proactive_last_at", "INTEGER NOT NULL DEFAULT 0"],
    ["proactive_context", "TEXT NOT NULL DEFAULT ''"],
  ];
  for (const [name, definition] of aiSettingsAdditions) {
    if (!aiSettingsColumns.has(name)) {
      await db.prepare("ALTER TABLE chat_ai_settings ADD COLUMN " + name + " " + definition).run();
    }
  }

  await db.prepare(
    "CREATE TABLE IF NOT EXISTS chat_ai_messages (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id TEXT NOT NULL, user_id TEXT NOT NULL, " +
      "role TEXT NOT NULL CHECK(role IN ('user','assistant')), content TEXT NOT NULL, created_at INTEGER NOT NULL" +
    ")",
  ).run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_chat_ai_messages_chat ON chat_ai_messages(chat_id, id DESC)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_chat_ai_messages_user ON chat_ai_messages(user_id, id DESC)").run();
  // Attribute legacy assistant replies to the latest user message in the same chat.
  // This allows one player to erase their own AI history without affecting others.
  await db.prepare(
    "UPDATE chat_ai_messages SET user_id = (" +
      "SELECT previous.user_id FROM chat_ai_messages AS previous " +
      "WHERE previous.chat_id = chat_ai_messages.chat_id AND previous.role = 'user' " +
      "AND previous.id < chat_ai_messages.id ORDER BY previous.id DESC LIMIT 1" +
    ") WHERE role = 'assistant' AND user_id = '0' AND EXISTS (" +
      "SELECT 1 FROM chat_ai_messages AS previous WHERE previous.chat_id = chat_ai_messages.chat_id " +
      "AND previous.role = 'user' AND previous.id < chat_ai_messages.id" +
    ")"
  ).run();

  await db.prepare("CREATE INDEX IF NOT EXISTS idx_users_balance ON users(balance DESC)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON user_achievements(telegram_id)").run();
  await ensureStoreSchema(db);
  await ensureDuelSchema(db);
}

async function handleUpdate(update, env) {
  const callbackQuery = update?.callback_query;
  if (callbackQuery) {
    await dispatchCallbackQuery(callbackQuery, env);
    return;
  }

  const message = update?.message;
  if (!message?.chat?.id || !message?.from?.id || typeof message.text !== "string") return;

  // Telegram group commands may arrive as /command@BotName; accept the same form for text aliases.
  const rawText = message.text.trim().replace(/^(\S+)@[A-Za-z0-9_]+(?=\s|$)/, "$1");
  const lowered = rawText.toLowerCase();
  const startCommand = lowered === "/start" || lowered.startsWith("/start ") || lowered.startsWith("/start@");
  const descriptionMatch = rawText.match(/^(?:\+описание|описание|\/description(?:@\w+)?)(?:\s+([\s\S]+))?$/i);
  const descriptionCommand = Boolean(descriptionMatch);
  const descriptionText = String(descriptionMatch?.[1] || "").trim();
  const parts = rawText.split(/\s+/);
  const transferPrefix = parts[0]?.toLowerCase() === "передать" && parts[1]?.toLowerCase() === "очки";
  const transferAmount = /^\d+$/.test(parts[2] || "") ? Number(parts[2]) : null;
  const transferUsername = parts[3]?.startsWith("@") ? parts[3].slice(1) : null;
  const transferMatch = transferAmount ? [rawText, String(transferAmount), transferUsername] : null;
  const command = startCommand ? "start" : normalizeCommand(rawText);
  const broadcastMatch = rawText.match(/^(?:\/)?оповещение(?:@\w+)?(?:\s+([\s\S]+))?$/i);
  const debugMatch = /^\/debug(?:@\w+)?$/i.test(rawText) || lowered === "диагностика";
  const startPayload = startCommand
    ? (rawText.match(/^\/start(?:@\w+)?(?:\s+([A-Za-z0-9_-]+))?/i)?.[1] || "")
    : "";

  const promoInputCandidate = /^[A-Za-z0-9]{8,20}$/.test(rawText) || lowered === "отмена";
  const aiSettingsCommand = ["настройка бота", "настройки бота", "настройка ии", "настройки ии", "ai_settings"].includes(command);
  const aiEnableCommand = command === "включить ии" || command === "ai_on";
  const aiDisableCommand = command === "выключить ии" || command === "ai_off";
  const repliedToMessage = Boolean(message.reply_to_message);
  let repliedToGamebro = false;
  if (message.reply_to_message?.from?.is_bot) {
    try {
      repliedToGamebro = isReplyToBotMessage(message, await getBotIdentity(env));
    } catch (error) {
      console.error("GAMEbro reply identity check failed:", error?.message || "Unknown error");
    }
  }
  const explicitAIAddress = /^(?:бот|гейм\s*бро|гей\s*бро)(?:[\s,:!?—-]+|$)/i.test(rawText) ||
    /^\/ai(?:@\w+)?(?:\s|$)/i.test(rawText) ||
    /^\/search(?:@\w+)?(?:\s|$)/i.test(rawText);
  const aiAddressed = ["group", "supergroup"].includes(message.chat.type) &&
    (explicitAIAddress ||
     (repliedToGamebro && !COMMANDS.includes(command) &&
      !isStoreMessage(rawText) && !isDuelMessage(rawText) &&
      !isFishingMessage(rawText) && !isMinesweeperMessage(rawText) &&
      !isMineMessage(rawText)));
  // Replies to other participants must not trigger implicit AI replies, but
  // explicit game commands in those replies still need normal command routing.
  if (!COMMANDS.includes(command) && !broadcastMatch && !debugMatch && !descriptionCommand && !transferPrefix &&
      !isStoreMessage(rawText) && !isDuelMessage(rawText) && !isFishingMessage(rawText) && !isMinesweeperMessage(rawText) && !isMineMessage(rawText) && !promoInputCandidate &&
      !aiSettingsCommand && !aiEnableCommand && !aiDisableCommand && !aiAddressed) return;
  await ensureSchema(env.shop_db);
  const knownChatNow = Math.floor(Date.now() / 1000);
  const knownChatTitle = String(message.chat.title || message.from.username || message.from.first_name || "").slice(0, 255);
  await env.shop_db.prepare(
    "INSERT INTO known_chats (chat_id, chat_type, title, active, first_seen_at, last_seen_at) VALUES (?, ?, ?, 1, ?, ?) " +
    "ON CONFLICT(chat_id) DO UPDATE SET chat_type = excluded.chat_type, title = excluded.title, active = 1, last_seen_at = excluded.last_seen_at",
  ).bind(String(message.chat.id), String(message.chat.type || "private"), knownChatTitle, knownChatNow, knownChatNow).run();

  if (debugMatch) {
    if (message.chat.type !== "private") {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "Диагностика доступна только в личном чате с ботом.");
      return;
    }
    const configuredCreatorId = String(env.CREATOR_ID || "").trim();
    const creatorById = configuredCreatorId && String(message.from.id) === configuredCreatorId;
    const creatorByUsername = String(message.from.username || "").toLowerCase() === CREATOR_USERNAME.toLowerCase();
    if (!creatorById && !creatorByUsername) {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "⛔ Команда доступна только создателю бота.");
      return;
    }
    await sendWebhookDiagnostics(env, message.chat.id);
    return;
  }

  // Feature handlers receive the canonical command, including emoji-prefixed aliases.
  const actionMessage = rawText.startsWith("/") || rawText !== message.text.trim() || command !== lowered
    ? { ...message, text: command }
    : message;
  await ensureUser(env.shop_db, message.from);

  if (broadcastMatch) {
    if (message.chat.type !== "private") {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "Команду оповещения можно запускать только в личном чате с ботом.");
      return;
    }
    const configuredCreatorId = String(env.CREATOR_ID || "").trim();
    const creatorById = configuredCreatorId && String(message.from.id) === configuredCreatorId;
    const creatorByUsername = String(message.from.username || "").toLowerCase() === CREATOR_USERNAME.toLowerCase();
    if (!creatorById && !creatorByUsername) {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "⛔ Команда доступна только создателю бота.");
      return;
    }
    const broadcastText = String(broadcastMatch[1] || message.reply_to_message?.text || message.reply_to_message?.caption || "").trim();
    if (!broadcastText) {
      await sendMessage(env.BOT_TOKEN, message.chat.id,
        "Использование: <code>оповещение текст сообщения</code>\nИли ответь на нужное сообщение командой <code>оповещение</code>.");
      return;
    }
    if (broadcastText.length > 4096) {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "Сообщение слишком длинное. Максимум — 4096 символов.");
      return;
    }
    const result = await broadcastToKnownChats(env, broadcastText);
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      "📢 Оповещение завершено.\n✅ Доставлено: <b>" + result.sent + "</b>\n⚠️ Не доставлено: <b>" + result.failed + "</b>\nВсего чатов: <b>" + result.total + "</b>.");
    return;
  }

  if (command === "стереть память") {
    const deleted = await clearChatAIMemory(env.shop_db, message.from.id);
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      deleted > 0
        ? "🧹 Память ИИ очищена. Удалено записей: " + deleted + "."
        : "🧹 У ИИ не было сохранённых воспоминаний о тебе.");
    return;
  }

  if (aiSettingsCommand || aiEnableCommand || aiDisableCommand) {
    if (!["group", "supergroup"].includes(message.chat.type)) {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "Эту команду нужно использовать в групповом чате.");
      return;
    }
    if (!await isChatAdministrator(env.BOT_TOKEN, message.chat.id, message.from.id)) {
      await sendMessage(env.BOT_TOKEN, message.chat.id, "Настраивать ИИ могут только администраторы этого чата.");
      return;
    }
    if (aiEnableCommand || aiDisableCommand) {
      await getChatAISettings(env.shop_db, message.chat.id);
      await env.shop_db.prepare("UPDATE chat_ai_settings SET enabled = ?, updated_at = ? WHERE chat_id = ?")
        .bind(aiEnableCommand ? 1 : 0, Date.now(), String(message.chat.id)).run();
    }
    await showChatAISettings(message.chat, message.from, env);
    return;
  }
  if (aiAddressed) {
    const daily = await trackDailyLogin(env.shop_db, message.from.id);
    await checkDailyAchievements(env.shop_db, message.from.id, Number(daily?.login_streak || 0), message.chat.id, env);
    await handleGroupAIMessage(message, env, rawText);
    return;
  }

  const daily = await trackDailyLogin(env.shop_db, message.from.id);
  await checkDailyAchievements(env.shop_db, message.from.id, Number(daily?.login_streak || 0), message.chat.id, env);

  if (command === "промокод") {
    await startPromoSession(message, message.from, env);
    return;
  }
  if (command === "промокоды дня") {
    await handleDailyPromoList(message, env);
    return;
  }
  if (command === "батл пасс") {
    await sendBattlePassView(env, message.chat.id, message.from.id, message.editMessageId, "pass");
    return;
  }
  if (await handlePromoSessionInput(message, message.from, env)) return;

  if (command === "профиль" || command === "мой профиль") await recordBattlePassActivity(env.shop_db,message.from.id,"profile");
  if (isMineMessage(rawText) || command === "шахта") {
    await recordBattlePassActivity(env.shop_db,message.from.id,"mine");
    await recordBattlePassActivity(env.shop_db,message.from.id,"game");
  }
  if (isFishingMessage(rawText) || command === "рыбалка") {
    await recordBattlePassActivity(env.shop_db,message.from.id,"fish");
    await recordBattlePassActivity(env.shop_db,message.from.id,"game");
  }
  if (["кубы","рулетка","сапёр"].includes(command) || isMinesweeperMessage(rawText)) {
    await recordBattlePassActivity(env.shop_db,message.from.id,"game");
  }
  if (command === "дуэль" || command === "дуэль на мечах") {
    await recordBattlePassActivity(env.shop_db,message.from.id,"duel");
    await recordBattlePassActivity(env.shop_db,message.from.id,"game");
  }

  if (await handleMineMessage(message, env)) return;

  if (isFishingMessage(rawText) || command === "рыбалка") {
    await ensureStoreSchema(env.shop_db);
    await handleFishingMessage({ ...message, text: command === "fish" ? "рыбалка" : rawText }, env, awardAchievement);
    return;
  }
  if (await handleMinesweeperMessage(actionMessage, env)) return;
  if (await handleRouletteMessage(actionMessage, env)) return;
  if (await handleCubesMessage(actionMessage, env)) return;
  if (await handleStoreMessage(actionMessage, env)) return;
  if (await handleDuelMessage(actionMessage, env)) return;
  if (descriptionCommand) {
    if (!descriptionText) {
      await sendMessage(env.BOT_TOKEN, message.chat.id,
        "Использование: <code>описание текст</code> или <code>+описание текст</code> (до 200 символов).");
    } else {
      await handleDescription(message, message.from, env, descriptionText);
    }
    return;
  }
  if (transferPrefix) {
    await handleTransfer(message, message.from, env, transferMatch);
    return;
  }
  if (command === "start") {
    await handleStart(message, message.from, env, startPayload);
    return;
  }
  if (command === "помощь" || command === "бот команды" || command === "команды") {
    await awardAchievement(env, message.from.id, "help_1", message.chat.id);
    await handleHelp(message, env);
    return;
  }
  if (command === "меню") {
    await awardAchievement(env, message.from.id, "menu_1", message.chat.id);
    await handleMainMenu(message, message.from, env);
    return;
  }
  if (command === "создатели" || command === "создатель" || command === "creators") {
    await awardAchievement(env, message.from.id, "creators", message.chat.id);
    const creatorLink = '<a href="https://t.me/' + CREATOR_USERNAME + '">@' + CREATOR_USERNAME + "</a>";
    await sendMessage(env.BOT_TOKEN, message.chat.id, "👑 <b>Создатели GAMEbro</b>\n👤 Создатель бота: " + creatorLink);
    return;
  }
  if (command === "ачивки" || command === "ачивка" || command === "достижения") {
    await handleAchievements(message, env, false);
    return;
  }
  if (command === "мои ачивки" || command === "мои достижения") {
    await handleAchievements(message, env, true);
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
}

export function normalizeCommand(raw) {
  const command = raw
    .trim()
    .toLowerCase()
    .replace(/^\/+/, "")
    .replace(/@\S+$/, "")
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/[.!?]+$/g, "")
    .trim();
  const aliases = {
    work: "работать", profile: "профиль", menu: "меню", help: "помощь",
    cubes: "кубы", fish: "рыбалка", mines: "сапёр", minesweeper: "сапёр", mine: "шахта", mining: "шахта",
    shop: "магазин", inventory: "инвентарь", top: "топ",
    achievements: "ачивки", creators: "создатели", roulette: "рулетка", duel: "дуэль",
    battlepass: "батл пасс", "battle pass": "батл пасс", "боевой пропуск": "батл пасс", broadcast: "оповещение",
  };
  return aliases[command] || command;
}

async function ensureUser(db, user) {
  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(" ").slice(0, 100) || "Игрок";
  await db.prepare(
    "INSERT INTO users (telegram_id, username, display_name, balance, gold, work_count) " +
    "VALUES (?, ?, ?, 0, 0, 0) " +
    "ON CONFLICT(telegram_id) DO UPDATE SET username = excluded.username, display_name = excluded.display_name",
  ).bind(String(user.id), user.username || null, displayName).run();
}

async function handleWork(message, user, env) {
  const db = env.shop_db;
  const now = Date.now();
  const player = await db.prepare(
    "SELECT equipped_item, vip_permanent, vip_until, chef_buff_until, work_bonus_until, work_bonus_amount, work_flat_until, work_flat_amount, work_multiplier_until, work_multiplier, beer_bonus_until, kfc_bonus_until, kfc_promo_until, sandwich_promo_until, promo_boost_until, pass_next_work_bonus, pass_next_work_multiplier FROM users WHERE telegram_id = ?",
  ).bind(String(user.id)).first();
  const storedPerk = String(player?.equipped_item || "");
  let equippedPerk = "";
  if (storedPerk) {
    const ownedPerk = await db.prepare(
      "SELECT 1 AS yes FROM user_perks WHERE telegram_id = ? AND perk_id = ?",
    ).bind(String(user.id), storedPerk).first();
    if (ownedPerk) {
      equippedPerk = storedPerk;
    } else {
      // Clear stale equipment instead of granting a perk the user no longer owns.
      await db.prepare("UPDATE users SET equipped_item = '' WHERE telegram_id = ? AND equipped_item = ?")
        .bind(String(user.id), storedPerk).run();
    }
  }
  const isVip = Number(player?.vip_permanent || 0) === 1 ||
    Number(player?.vip_until || 0) > Math.floor(now / 1000);
  let workCooldown = isVip ? 20 * 60 * 1000 : WORK_COOLDOWN_MS;
  if (equippedPerk === "soda_hat") workCooldown = Math.floor(workCooldown / 2);
  else if (equippedPerk === "lollipop") workCooldown = Math.max(60 * 1000, workCooldown - 8 * 60 * 1000);
  else if (equippedPerk === "moon_medallion") workCooldown = Math.max(60 * 1000, workCooldown - 5 * 60 * 1000);

  // Reserve the cooldown atomically so two simultaneous messages cannot pay twice.
  const reservation = await db.prepare(
    "UPDATE users SET last_work_at = ? WHERE telegram_id = ? " +
    "AND (last_work_at IS NULL OR last_work_at <= ?)",
  )
    .bind(now, String(user.id), now - workCooldown)
    .run();

  if (Number(reservation.meta?.changes || 0) === 0) {
    const row = await db.prepare(
      "SELECT last_work_at FROM users WHERE telegram_id = ?",
    )
      .bind(String(user.id))
      .first();

    const lastWorkAt = Number(row?.last_work_at || now);
    const remaining = Math.max(1000, workCooldown - (now - lastWorkAt));

    await sendMessage(
      env.BOT_TOKEN,
      message.chat.id,
      "⏳ Следующая работа будет доступна через <b>" + formatDuration(remaining) + "</b>.",
    );
    return;
  }

  // Once the cooldown is ready, work is always credited. A failed random roll
  // must never consume the player's 30-minute attempt without a reward.
  const reward = randomInt(WORK_REWARD_MIN, WORK_REWARD_MAX);
  const perkBonus = equippedPerk === "soda_hat" ? 300 : equippedPerk === "golden_coin" ? 250 : equippedPerk === "moon_medallion" ? 500 : 0;
  const medallionBonus = equippedPerk === "medallion"
    ? Math.round((reward + perkBonus) * 0.18)
    : 0;
  const nowSeconds = Math.floor(now / 1000);
  const nextWorkBonus = Number(player?.work_bonus_until || 0) > nowSeconds ? Number(player?.work_bonus_amount || 0) : 0;
  const flatWorkBonus = Number(player?.work_flat_until || 0) > nowSeconds ? Number(player?.work_flat_amount || 0) : 0;
  const beerBonus = Number(player?.beer_bonus_until || 0) > nowSeconds ? 150 : 0;
  const kfcBonus = Number(player?.kfc_bonus_until || 0) > nowSeconds ? 300 : 0;
  const passNextWorkBonus = Math.max(0, Number(player?.pass_next_work_bonus || 0));
  const subtotal = reward + perkBonus + medallionBonus + nextWorkBonus + flatWorkBonus + beerBonus + kfcBonus + passNextWorkBonus;
  const workMultiplierActive = Number(player?.work_multiplier_until || 0) > nowSeconds;
  const workMultiplier = Math.max(
    workMultiplierActive ? Math.max(1, Number(player?.work_multiplier || 1)) : 1,
    passNextWorkBonus > 0 ? Math.max(1, Number(player?.pass_next_work_multiplier || 2)) : 1,
  );
  const multipliedSubtotal = Math.trunc(subtotal * workMultiplier);
  const chefBuffActive = Number(player?.chef_buff_until || 0) > nowSeconds;
  const promoChance = calculateWorkPromoChance(player || {},equippedPerk,nowSeconds);
  let workPromoCode = "";
  if (Math.random() < promoChance) {
    const rewardItem = PROMO_REWARD_ITEMS[randomInt(0,PROMO_REWARD_ITEMS.length-1)];
    for (let attempt=0; attempt<5 && !workPromoCode; attempt+=1) {
      const candidate = randomPromoCode(10);
      const inserted = await db.prepare(
        "INSERT OR IGNORE INTO promo_codes (code,reward_item,position,expires_at,created_at,owner_user_id) VALUES (?,?,0,?,?,?)",
      ).bind(candidate,rewardItem,nowSeconds+24*60*60,nowSeconds,String(user.id)).run();
      if (Number(inserted.meta?.changes || 0)>0) workPromoCode=candidate;
    }
  }
  const chefBuffBonus = chefBuffActive ? Math.round(multipliedSubtotal * 0.15) : 0;
  // The work action itself pays 100–300 points. Perks and active boosts
  // are additional bonuses and must never be clipped by the base reward range.
  const totalReward = Math.trunc(multipliedSubtotal + chefBuffBonus);
  const bonusTotal = totalReward - reward;
  const bonusExplanation = bonusTotal > 0
    ? "\n🎁 Бонусы от перков и усилений: +" + formatNumber(bonusTotal) + "🌀"
    : "";
  await db.prepare(
    "UPDATE users SET balance = balance + ?, work_count = work_count + 1, " +
    "work_bonus_amount = CASE WHEN work_bonus_until = ? AND work_bonus_amount = ? AND work_bonus_until > ? THEN 0 ELSE work_bonus_amount END, " +
    "work_bonus_until = CASE WHEN work_bonus_until = ? AND work_bonus_amount = ? AND work_bonus_until > ? THEN 0 ELSE work_bonus_until END, " +
    "pass_next_work_bonus = 0, pass_next_work_multiplier = 1 " +
    "WHERE telegram_id = ?",
  )
    .bind(totalReward, Number(player?.work_bonus_until||0), Number(player?.work_bonus_amount||0), nowSeconds, Number(player?.work_bonus_until||0), Number(player?.work_bonus_amount||0), nowSeconds, String(user.id))
    .run();

  const row = await db.prepare(
    "SELECT balance, work_count FROM users WHERE telegram_id = ?",
  )
    .bind(String(user.id))
    .first();

  if (!row) throw new Error("Player row disappeared after work reward.");

  const battlePassSnowflakesAdded = await addBattlePassSnowflakes(db,user.id,50);
  await sendMessage(
    env.BOT_TOKEN,
    message.chat.id,
    "✅ <b>РАБОТА ЗАСЧИТАНА!</b>\n" +
      "⏳ Следующая работа через <b>" + formatDuration(workCooldown) + "</b>\n" +
      "💼 Базовая оплата за работу: <b>" + formatNumber(reward) + "🌀</b>\n" +
      (passNextWorkBonus > 0 ? "🧊 Сосулька: +200🌀, затем ×2 к полной сумме.\n" : "") +
      (bonusTotal > 0 ? "💰 Итого с бонусами: <b>" + formatNumber(totalReward) + "🌀</b>\n" : "") +
      bonusExplanation + "\n" +
      (battlePassSnowflakesAdded ? "❄ Боевой пропуск: +50 снежинок\n" : "") +
            "📊 Баланс: <b>" + formatNumber(row.balance) + "🌀</b>" +
      (workPromoCode ? "\n🎫 Промокод за работу: <code>" + workPromoCode + "</code>\n⏳ Действует 24 часа. Активировать можешь только ты." : ""),
  );

  await recordBattlePassActivities(db,user.id,[{event:"work",amount:1},{event:"work_points",amount:totalReward}]);
  await checkWorkAchievements(db, user.id, Number(row.work_count || 0), message.chat.id, env);
  await checkBalanceAchievements(db, user.id, message.chat.id, env);
}

async function handleProfile(message, user, env) {
  const row = await env.shop_db.prepare(
    "SELECT display_name, balance, gold, gold_bits, equipped_item, description, work_count, transfer_count, login_streak, " +
    "vip_permanent, vip_until, blue_check, backpack_until " +
    "FROM users WHERE telegram_id = ?",
  )
    .bind(String(user.id))
    .first();

  if (!row) throw new Error("Player profile was not found.");
  const [achievementStats, fishingStats, playerContext] = await Promise.all([
    env.shop_db.prepare("SELECT COUNT(*) AS total FROM user_achievements WHERE telegram_id = ?")
      .bind(String(user.id)).first(),
    getFishingProfileStats(env.shop_db, String(user.id)),
    getPlayerAIContext(env.shop_db, String(user.id)),
  ]);
  const activeEffects = playerContext.split("Активные эффекты и статусы:\n")[1] || "Активных эффектов нет";

  const displayName = escapeHtml(row.display_name || user.first_name || "Игрок");
  const username = user.username ? "@" + escapeHtml(user.username) : "username не указан";
  const perkNames = {
    medallion: "🏅 Медальон",
    lollipop: "🍭 Леденец",
    soda_hat: "🧢 Шапка",
    chef_hat: "👨‍🍳 Повар",
  };
  const equipped = row.equipped_item
    ? (perkNames[row.equipped_item] || escapeHtml(row.equipped_item))
    : "нет";
  const description = row.description ? escapeHtml(row.description) : "Описание пока не добавлено";
  const now = Math.floor(Date.now() / 1000);
  const vipStatus = Number(row.vip_permanent || 0) === 1
    ? "навсегда"
    : Number(row.vip_until || 0) > now
      ? "активен до " + new Date(Number(row.vip_until) * 1000).toLocaleDateString("ru-RU")
      : "не активен";
  const profile =
    "👤 <b>ПРОФИЛЬ ИГРОКА</b>\n" +
    "━━━━━━━━━━━━━━━━━━\n" +
    "<b>" + displayName + "</b> · " + username + "\n\n" +
    "💰 <b>ЭКОНОМИКА</b>\n" +
    "Баланс: <b>" + formatNumber(row.balance) + " 🌀</b>\n" +
    "Голд: <b>" + formatGold(row.gold) + "</b> · кусочки: <b>" + formatNumber(row.gold_bits) + "</b>\n\n" +
    "✨ <b>СТАТУС</b>\n" +
    "VIP: <b>" + vipStatus + "</b>\n" +
    "Синяя галочка: <b>" + (Number(row.blue_check || 0) === 1 ? "есть" : "нет") + "</b>\n" +
    "Экипированный перк: <b>" + equipped + "</b>\n\n" +
    "📊 <b>СТАТИСТИКА</b>\n" +
    "Работ: <b>" + formatNumber(row.work_count) + "</b> · передач: <b>" + formatNumber(row.transfer_count) + "</b>\n" +
    "🔥 Серия: <b>" + formatNumber(row.login_streak) + " дн.</b>\n" +
    "🏆 Достижения: <b>" + formatNumber(achievementStats?.total || 0) + " из " + ACHIEVEMENTS.length + "</b>\n" +
    "🎣 Рыбалка: <b>" + escapeHtml(fishingStats.rodName) + "</b> · рыб: <b>" + formatNumber(fishingStats.fishCount) + "</b> · видов: <b>" + fishingStats.fishKinds + "</b>\n\n" +
    "✨ <b>ДЕЙСТВУЮЩИЕ ЭФФЕКТЫ</b>\n" + escapeHtml(activeEffects) + "\n\n" +
    "📝 <b>ОПИСАНИЕ</b>\n<i>" + description + "</i>";

  await sendOrEditMessage(env.BOT_TOKEN, message.chat.id, message.editMessageId, profile, { reply_markup: { inline_keyboard: [] } });
}

async function handleDescription(message, user, env, rawDescription) {
  const description = rawDescription.trim().replace(/\s+/g, " ");
  if (!description) {
    await sendMessage(env.BOT_TOKEN, message.chat.id, "Использование: <code>описание текст</code> или <code>+описание текст</code>.");
    return;
  }
  if (description.length > 200) {
    await sendMessage(env.BOT_TOKEN, message.chat.id, "Описание слишком длинное. Максимум — 200 символов.");
    return;
  }

  const previous = await env.shop_db.prepare("SELECT description FROM users WHERE telegram_id = ?")
    .bind(String(user.id)).first();

  await env.shop_db.prepare(
    "UPDATE users SET description = ? WHERE telegram_id = ?",
  )
    .bind(description, String(user.id))
    .run();

  if (!previous?.description) await awardAchievement(env, user.id, "profile_desc_1", message.chat.id);
  await checkBalanceAchievements(env.shop_db, user.id, message.chat.id, env);

  await sendMessage(
    env.BOT_TOKEN,
    message.chat.id,
    "✅ Описание профиля обновлено.\n📝 " + escapeHtml(description),
  );
}


async function startPromoSession(message, user, env) {
  const now = Math.floor(Date.now() / 1000);
  await env.shop_db.prepare(
    "INSERT INTO promo_sessions (telegram_id, expires_at) VALUES (?, ?) " +
    "ON CONFLICT(telegram_id) DO UPDATE SET expires_at = excluded.expires_at",
  ).bind(String(user.id), now + PROMO_SESSION_SECONDS).run();

  await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,
    "🎫 <b>Ввод промокода</b>\n\nОтправь код одним сообщением. У тебя есть 5 минут.\nДля отмены напиши «отмена».",
    mainMenuKeyboard(user.id));
}

async function handlePromoSessionInput(message, user, env) {
  const inputText = String(message.text || "").trim();
  const normalizedInput = inputText.toLowerCase();
  const isPromoCodeInput = /^[A-Za-z0-9]{8,20}$/.test(inputText);
  const isCancelInput = normalizedInput === "отмена";
  // An unfinished promo session must never consume bot commands or ordinary chat messages.
  if (!isPromoCodeInput && !isCancelInput) return false;

  const userId = String(user.id);
  const now = Math.floor(Date.now() / 1000);
  const session = await env.shop_db.prepare(
    "SELECT expires_at FROM promo_sessions WHERE telegram_id = ?",
  ).bind(userId).first();

  if (!session) return false;
  if (Number(session.expires_at || 0) <= now) {
    await env.shop_db.prepare("DELETE FROM promo_sessions WHERE telegram_id = ?").bind(userId).run();
    await sendMessage(env.BOT_TOKEN, message.chat.id, "⌛ Время ввода промокода истекло. Открой ввод ещё раз из меню.");
    return true;
  }

  if (String(message.text || "").trim().toLowerCase() === "отмена") {
    await env.shop_db.prepare("DELETE FROM promo_sessions WHERE telegram_id = ?").bind(userId).run();
    await sendMessage(env.BOT_TOKEN, message.chat.id, "Ввод промокода отменён.");
    return true;
  }

  const code = String(message.text || "").trim();
  if (!/^[A-Za-z0-9]{8,20}$/.test(code)) {
    await sendMessage(env.BOT_TOKEN, message.chat.id, "Формат кода неверный. Проверь код из сообщения о ежедневных промокодах или напиши «отмена».");
    return true;
  }

  const result = await redeemPromoReward(env.shop_db, userId, code, now);
  if (result.ok) {
    await env.shop_db.prepare("DELETE FROM promo_sessions WHERE telegram_id = ?").bind(userId).run();
    await sendMessage(
      env.BOT_TOKEN,
      message.chat.id,
      "✅ Промокод активирован. Предмет добавлен в инвентарь.",
    );
    return true;
  }

  if (result.reason === "already_used" || result.reason === "expired" || result.reason === "invalid_reward") {
    await env.shop_db.prepare("DELETE FROM promo_sessions WHERE telegram_id = ?").bind(userId).run();
  }
  await sendMessage(env.BOT_TOKEN, message.chat.id, "❌ " + escapeHtml(result.message || "Не удалось активировать промокод."));
  return true;
}

function getPacificDateClock(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: values.year + "-" + values.month + "-" + values.day,
    hour: Number(values.hour || 0),
  };
}

async function maybeGenerateDailyPromos(env) {
  const local = getPacificDateClock();
  if (local.hour < DAILY_PROMO_HOUR) return;

  const db = env.shop_db;
  const claim = await db.prepare(
    "INSERT INTO app_state (key, value) VALUES ('daily_promos_date', ?) " +
    "ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE app_state.value <> excluded.value",
  ).bind(local.date).run();
  if (Number(claim.meta?.changes || 0) === 0) return;

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + 24 * 60 * 60;
  await db.prepare(
    "DELETE FROM promo_redemptions WHERE code IN (SELECT code FROM promo_codes WHERE expires_at <= ?)",
  ).bind(now).run();
  await db.prepare("DELETE FROM promo_codes WHERE expires_at <= ?").bind(now).run();

  const dailyCodes = [];
  const rewards = selectDailyPromoRewards();
  for (let index = 0; index < rewards.length; index += 1) {
    const reward = rewards[index];
    const code = randomPromoCode(12);
    await db.prepare(
      "INSERT OR REPLACE INTO promo_codes (code, reward_item, position, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    ).bind(code, reward, index + 1, expiresAt, now).run();
    dailyCodes.push({ code });
  }

  const announcement = "🎁 <b>Ежедневные промокоды GAMEbro</b>\n\n" +
    dailyCodes.map((item, index) => (index + 1) + ". <code>" + item.code + "</code>").join("\n") +
    "\n\nКаждый код можно активировать один раз. Срок действия — 24 часа.\n" +
    "Ввод: меню → «Ввести промокод».";
  const users = await db.prepare("SELECT telegram_id FROM users").all();
  const ids = (users.results || []).map((row) => row.telegram_id).filter(Boolean);

  for (let offset = 0; offset < ids.length; offset += 20) {
    const batch = ids.slice(offset, offset + 20);
    await Promise.allSettled(batch.map((chatId) =>
      sendMessage(env.BOT_TOKEN, chatId, announcement),
    ));
    if (offset + 20 < ids.length) await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  console.log("[daily_promos] created " + dailyCodes.length + " codes; notified " + ids.length + " users");
}

async function handleDailyPromoList(message, env) {
  const now = Math.floor(Date.now() / 1000);
  const result = await env.shop_db.prepare(
    "SELECT UPPER(code) AS code, reward_item FROM promo_codes WHERE expires_at > ? ORDER BY position ASC",
  ).bind(now).all();
  const rows = result.results || [];
  if (!rows.length) {
    await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,
      "🎁 Сегодняшние промокоды ещё не опубликованы. Новые коды появляются ежедневно после 09:00 по московскому времени.",
      mainMenuKeyboard(message.from.id));
    return;
  }
  const lines = rows.map((row, index) =>
    (index + 1) + ". <code>" + escapeHtml(row.code) + "</code>",
  );
  await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,
    "🎁 <b>ЕЖЕДНЕВНЫЕ ПРОМОКОДЫ</b>\n\n" + lines.join("\n") +
      "\n\nКаждый код можно активировать один раз. Срок действия — 24 часа.",
    mainMenuKeyboard(message.from.id));
}

async function trackDailyLogin(db, userId) {
  return await db.prepare(
    "UPDATE users SET login_streak = CASE " +
      "WHEN last_seen_day = date('now') THEN login_streak " +
      "WHEN last_seen_day = date('now', '-1 day') THEN login_streak + 1 ELSE 1 END, " +
      "last_seen_day = date('now') WHERE telegram_id = ? RETURNING login_streak",
  ).bind(String(userId)).first();
}

async function checkDailyAchievements(db, userId, streak, chatId, env) {
  for (const [n,id] of [[7,"streak_7"],[30,"streak_30"],[100,"streak_100"],[365,"dedicated"],[500,"daily_500"]]) {
    if (streak >= n) await awardAchievement(env,userId,id,chatId);
  }
}

async function checkWorkAchievements(db,userId,count,chatId,env) {
  for (const item of ACHIEVEMENTS) if (item.metric==="work_count" && count>=item.threshold) {
    await awardAchievement(env,userId,item.id,chatId);
  }
}

async function checkBalanceAchievements(db,userId,chatId,env) {
  for (let pass=0; pass<ACHIEVEMENTS.length; pass+=1) {
    const row=await db.prepare("SELECT balance FROM users WHERE telegram_id=?")
      .bind(String(userId)).first();
    const balance=Number(row?.balance||0);
    let awardedAny=false;
    for (const item of ACHIEVEMENTS) {
      if (item.metric==="balance" && balance>=item.threshold) {
        const awarded=await awardAchievement(env,userId,item.id,chatId);
        if (awarded) awardedAny=true;
      }
    }
    if (!awardedAny) break;
  }
}

async function awardAchievement(env,userId,achievementId,chatId=null,checkMeta=true) {
  const item=ACHIEVEMENTS_BY_ID[achievementId];
  if(!item) return false;
  const inserted=await env.shop_db.prepare(
    "INSERT OR IGNORE INTO user_achievements(telegram_id,achievement_id) VALUES(?,?)",
  ).bind(String(userId),achievementId).run();
  if(Number(inserted.meta?.changes||0)===0) return false;

  let rewardText="";
  if(item.rewardType==="points" && item.reward>0) {
    await env.shop_db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=?")
      .bind(item.reward,String(userId)).run();
    rewardText="\n💰 +"+formatNumber(item.reward)+"🌀";
  } else if(item.rewardType==="gold_bits" && item.reward>0) {
    await env.shop_db.prepare("UPDATE users SET gold_bits=gold_bits+? WHERE telegram_id=?")
      .bind(item.reward,String(userId)).run();
    rewardText="\n🪙 +"+formatNumber(item.reward)+" кусочков голды";
  }

  const note="🏆 <b>Новое достижение!</b>\n\n"+item.emoji+" <b>"+escapeHtml(item.name)+"</b>\n"+
    "<i>"+escapeHtml(item.description)+"</i>"+rewardText;
  try { await sendMessage(env.BOT_TOKEN,userId,note); }
  catch { if(chatId) { try { await sendMessage(env.BOT_TOKEN,chatId,note); } catch {} } }

  if(checkMeta && !achievementId.startsWith("ach_")) {
    const row=await env.shop_db.prepare("SELECT COUNT(*) AS total FROM user_achievements WHERE telegram_id=?")
      .bind(String(userId)).first();
    const total=Number(row?.total||0);
    for(const [n,id] of [[1,"ach_1"],[10,"ach_10"],[25,"ach_25"],[50,"ach_50"],[75,"ach_75"],[100,"ach_100"]]) {
      if(total>=n) await awardAchievement(env,userId,id,chatId,false);
    }
    const today=await env.shop_db.prepare(
      "SELECT COUNT(*) AS total FROM user_achievements WHERE telegram_id=? AND date(awarded_at)=date('now')",
    ).bind(String(userId)).first();
    if(Number(today?.total||0)>=10) await awardAchievement(env,userId,"perfect_day",chatId,false);
  }
  return true;
}

async function handleAchievements(message,env,onlyEarned) {
  const result=await env.shop_db.prepare("SELECT achievement_id FROM user_achievements WHERE telegram_id=?")
    .bind(String(message.from.id)).all();
  const earned=new Set((result.results||[]).map((row)=>row.achievement_id));
  const selected=onlyEarned?ACHIEVEMENTS.filter((item)=>earned.has(item.id)):ACHIEVEMENTS;
  if(onlyEarned && selected.length===0) {
    await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,"🏆 У тебя пока нет достижений (0/"+ACHIEVEMENTS.length+").",mainMenuKeyboard(message.from.id));
    return;
  }
  const grouped=new Map();
  for(const item of selected) {
    if(!grouped.has(item.category)) grouped.set(item.category,[]);
    grouped.get(item.category).push(item);
  }
  const rows=[];
  for(const [category,items] of grouped) {
    rows.push("<b>"+escapeHtml(category)+"</b>");
    for(const item of items) {
      const mark=earned.has(item.id)?"✅":"▫️";
      const reward=item.rewardType==="points"?" · +"+formatNumber(item.reward)+"🌀":
        item.rewardType==="gold_bits"?" · +"+formatNumber(item.reward)+" кусочков голды":"";
      rows.push(mark+" "+item.emoji+" <b>"+escapeHtml(item.name)+"</b> — <i>"+escapeHtml(item.description)+"</i>"+reward);
    }
  }
  const heading=onlyEarned?"🏆 <b>ТВОИ ДОСТИЖЕНИЯ ("+earned.size+"/"+ACHIEVEMENTS.length+")</b>\n\n":
    "🏆 <b>ДОСТИЖЕНИЯ GAMEbro ("+earned.size+"/"+ACHIEVEMENTS.length+")</b>\n\n";
  await sendChunkedMessage(env.BOT_TOKEN,message.chat.id,heading+rows.join("\n"),3500,mainMenuKeyboard(message.from.id),message.editMessageId);
}

async function sendChunkedMessage(token,chatId,text,maxLength=3500,finalExtra={},firstMessageId=null) {
  const chunks=[];
  let part="";
  for(const line of text.split("\n")) {
    const candidate=part?part+"\n"+line:line;
    if(candidate.length>maxLength && part) { chunks.push(part); part=line; }
    else part=candidate;
  }
  if(part) chunks.push(part);
  if(!chunks.length) return;
  if(firstMessageId) {
    await sendOrEditMessage(token,chatId,firstMessageId,chunks[0],finalExtra);
    for(const chunk of chunks.slice(1)) await sendMessage(token,chatId,chunk);
    return;
  }
  for(let i=0;i<chunks.length;i++) await sendMessage(token,chatId,chunks[i],i===chunks.length-1?finalExtra:{});
}

async function handleStart(message,user,env,startPayload = "") {
  await checkBalanceAchievements(env.shop_db,user.id,message.chat.id,env);
  const welcome = "🎮 <b>Добро пожаловать в GAMEbro!</b>\n\n" +
    "📋 Напиши <b>«меню»</b>, чтобы открыть главное меню и выбрать нужный раздел.\n" +
    "💰 Напиши <b>«работать»</b>, чтобы выполнить работу и получить очки 🌀.\n" +
    "👤 Команда <b>«профиль»</b> покажет твой баланс и статистику.";
  await sendMessage(env.BOT_TOKEN,message.chat.id,welcome,mainMenuKeyboard(user.id));

  const groupLink = await verifyGroupStartPayload(startPayload,env);
  if (!groupLink) return;

  try {
    await env.shop_db.prepare(
      "INSERT INTO group_user_links (chat_id, telegram_id, linked_at) VALUES (?, ?, ?) " +
      "ON CONFLICT(chat_id, telegram_id) DO UPDATE SET linked_at = excluded.linked_at",
    ).bind(groupLink.chatId,String(user.id),Date.now()).run();

    const playerLink = '<a href="tg://user?id=' + escapeHtml(String(user.id)) + '">' +
      escapeHtml([user.first_name,user.last_name].filter(Boolean).join(" ") || "Игрок") + "</a>";
    const userTag = user.username ? " (@" + escapeHtml(user.username) + ")" : "";
    const action = GROUP_START_ACTIONS[groupLink.actionCode] || GROUP_START_ACTIONS.general;
    const location = action.location || "в этой группе";
    const instruction = "Чтобы " + escapeHtml(action.purpose) + ", напиши " + escapeHtml(location) + " <code>" +
      escapeHtml(action.command) + "</code>." + (action.note ? "\n" + escapeHtml(action.note) : "");
    await sendMessage(env.BOT_TOKEN,groupLink.chatId,
      "✅ <b>Личный доступ GAMEbro подключён!</b>\n\n" +
      playerLink + userTag + ", теперь можешь продолжить прямо в этой группе.\n\n" +
      instruction + "\n\n" +
      "Другие команды здесь: <code>меню</code>, <code>работать</code>, <code>профиль</code>, " +
      "<code>магазин</code>, <code>инвентарь</code>, <code>ачивки</code>, <code>топ</code>, <code>дуэль</code>.\n" +
      "Повторно открывать личный чат для этой группы не нужно.");
  } catch (error) {
    console.error("Could not link source group after /start:",error?.message || "Unknown error");
  }
}

function requiresPrivateChat(command,rawText,startCommand) {
  if (startCommand) return true;
  const text = String(rawText || "").trim().toLowerCase();
  const accountCommands = [
    "меню","работать","фарма","профиль","мой профиль","топ","топ бота",
    "магазин","shop","инвентарь","снять перк","снять","промокод","промокоды дня",
    "ачивки","ачивка","достижения","мои ачивки","мои достижения",
    "дуэль","дуэль на мечах","дуэль стата","дуэль статистика","топ дуэлей","дуэли",
  ];
  return accountCommands.includes(command) ||
    text === "/shop" ||
    /^использовать предмет(?:\s+\d+)?$/.test(text) ||
    text.startsWith("+описание ") ||
    /^передать\s+очки(?:\s|$)/i.test(text);
}

function getGroupStartActionCode(command,rawText) {
  const text = String(rawText || "").trim().toLowerCase();
  if (/^передать\s+очки(?:\s|$)/i.test(text)) return "transfer";
  if (text.startsWith("+описание ")) return "description";
  if (/^использовать предмет(?:\s+\d+)?$/.test(text)) return "item";
  if (command === "снять перк" || command === "снять") return "remove_perk";
  if (command.startsWith("мои ")) return "my_achievements";
  if (command === "дуэль на мечах") return "duel_bot";
  if (command === "дуэль стата" || command === "дуэль статистика" || command === "дуэли") return "duel_stats";
  if (command === "топ дуэлей") return "duel_top";
  if (command.startsWith("дуэль")) return "duel";
  const codes = {
    меню: "menu", работать: "work", фарма: "work",
    профиль: "profile", "мой профиль": "profile", "стереть память": "forget",
    магазин: "shop", shop: "shop", инвентарь: "inventory",
    промокод: "promo", "промокоды дня": "daily",
    ачивки: "achievements", ачивка: "achievements", достижения: "achievements",
    "мои ачивки": "my_achievements", "мои достижения": "my_achievements",
    топ: "top", "топ бота": "top", "топ дуэлей": "duel_top",
    profile: "profile", shop: "shop", inventory: "inventory",
    achievements: "achievements", my_achievements: "my_achievements",
    top: "top", daily_promos: "daily",
  };
  return codes[command] || "general";
}

async function isGroupUserLinked(db,chatId,userId) {
  const row = await db.prepare(
    "SELECT 1 AS linked FROM group_user_links WHERE chat_id = ? AND telegram_id = ?",
  ).bind(String(chatId),String(userId)).first();
  return Boolean(row?.linked);
}

async function sendGroupPrivatePrompt(message,env,command,rawText) {
  let botUsername = "";
  try {
    botUsername = await getBotUsername(env);
  } catch (error) {
    console.error("Could not resolve bot username:",error?.message || "Unknown error");
  }

  const actionCode = getGroupStartActionCode(command,rawText);
  const action = GROUP_START_ACTIONS[actionCode] || GROUP_START_ACTIONS.general;
  const playerName = [message.from.first_name,message.from.last_name].filter(Boolean).join(" ") || "Игрок";
  const afterStart = action.location
    ? "После нажатия Start напиши " + escapeHtml(action.location) + " <code>" + escapeHtml(action.command) + "</code>."
    : "После этого вернись сюда: бот подтвердит подключение и ты сможешь продолжить прямо в этой группе.";
  const text = "📩 <b>" + escapeHtml(playerName) + ", сначала подключи GAMEbro!</b>\n\n" +
    "Ты впервые используешь игровые команды в этой группе. Открой личный чат с ботом и нажми <b>Start</b>.\n" +
    afterStart + "\n\n" +
    "Твой запрос: <b>" + escapeHtml(action.purpose) + "</b>. " + (action.location ? "Команда: " : "После подключения напиши ") +
    "<code>" + escapeHtml(action.command) + "</code>." + (action.note ? "\n" + escapeHtml(action.note) : "");

  const extra = botUsername ? {
    reply_markup: { inline_keyboard: [[{
      text: "📩 Открыть личный чат с GAMEbro",
      url: "https://t.me/" + botUsername + "?start=" +
        await createGroupStartPayload(message.chat.id,env,actionCode),
    }]] },
  } : {};
  await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,text,extra);
}

async function getBotIdentity(env) {
  const token = String(env.BOT_TOKEN || "");
  if (!token) throw new Error("Telegram bot token is not configured.");
  if (cachedBotIdentityToken !== token) {
    cachedBotIdentityToken = token;
    cachedBotId = "";
    cachedBotUsername = "";
  }
  if (cachedBotId && cachedBotUsername) {
    return { id: cachedBotId, username: cachedBotUsername };
  }

  const response = await fetch("https://api.telegram.org/bot" + token + "/getMe");
  let result;
  try { result = await response.json(); }
  catch { throw new Error("Telegram getMe returned invalid JSON."); }
  const id = String(result?.result?.id || "");
  const username = String(result?.result?.username || "").replace(/^@/,"");
  if (!response.ok || result?.ok !== true || !/^\d+$/.test(id) || !/^[A-Za-z0-9_]{5,32}$/.test(username)) {
    throw new Error(result?.description || "Telegram bot identity is unavailable.");
  }
  cachedBotId = id;
  cachedBotUsername = username;
  return { id, username };
}

async function getBotId(env) {
  return (await getBotIdentity(env)).id;
}

async function getBotUsername(env) {
  const configured = String(env.BOT_USERNAME || "").trim().replace(/^@/,"");
  if (/^[A-Za-z0-9_]{5,32}$/.test(configured)) return configured;
  return (await getBotIdentity(env)).username;
}

async function createGroupStartPayload(chatId,env,actionCode="menu") {
  const id = BigInt(String(chatId));
  const idPart = (id < 0n ? "n" : "p") + (id < 0n ? -id : id).toString(16);
  const safeAction = Object.hasOwn(GROUP_START_ACTIONS,actionCode) ? actionCode : "general";
  const signature = await signGroupPayload(idPart,env,safeAction);
  return "g" + idPart + "_" + safeAction + "_" + signature;
}

async function verifyGroupStartPayload(payload,env) {
  const value = String(payload || "");
  const current = value.match(/^g([np][0-9a-f]{1,16})_([a-z_]{3,20})_([A-Za-z0-9_-]{12})$/i);
  const legacy = value.match(/^g([np][0-9a-f]{1,16})_([A-Za-z0-9_-]{12})$/i);
  let idPart, actionCode, suppliedSignature, legacyFormat = false;
  if (current) {
    idPart = current[1];
    actionCode = current[2].toLowerCase();
    suppliedSignature = current[3];
    if (!Object.hasOwn(GROUP_START_ACTIONS,actionCode)) return null;
  } else if (legacy) {
    idPart = legacy[1];
    actionCode = "general";
    suppliedSignature = legacy[2];
    legacyFormat = true;
  } else {
    return null;
  }

  const expected = await signGroupPayload(idPart,env,legacyFormat ? "" : actionCode);
  if (!constantTimeEqual(expected,suppliedSignature)) return null;
  const sign = idPart[0] === "n" ? -1n : 1n;
  const id = BigInt("0x" + idPart.slice(1)) * sign;
  return { chatId:id.toString(), actionCode };
}

async function signGroupPayload(idPart,env,actionCode="") {
  const secret = String(env.TELEGRAM_WEBHOOK_SECRET || env.BOT_TOKEN || "");
  const key = await crypto.subtle.importKey(
    "raw",new TextEncoder().encode(secret),{ name:"HMAC",hash:"SHA-256" },false,["sign"],
  );
  const signedValue = actionCode
    ? "GAMEbro group start:" + idPart + ":" + actionCode
    : "GAMEbro group start:" + idPart;
  const signature = await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(signedValue));
  const shortSignature = new Uint8Array(signature).slice(0,9);
  let binary = "";
  for (const byte of shortSignature) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
}

async function handleMainMenu(message,user,env) {
  const text = "🎮 <b>GAMEbro</b>  ·  <b>ИГРОВОЙ ЦЕНТР</b>\n" +
    "━━━━━━━━━━━━━━━━━━━━\n\n" +
    "Выбери нужный раздел. Все кнопки меню доступны только тому, кто его открыл.";
  await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,text,mainMenuKeyboard(user.id));
}

async function showGamesMenu(message,user,env) {
  const id = String(user.id);
  const keyboard = { reply_markup:{ inline_keyboard:[
    [{ text:"🎲 Кубы (50🌀)",callback_data:"gm:"+id+":cubes" }],
    [{ text:"🎰 Рулетка (50🌀)",callback_data:"gm:"+id+":roulette" }],
    [{ text:"🎣 Рыбалка",callback_data:"gm:"+id+":fishing" }],
    [{ text:"💣 Сапёр 9×9",callback_data:"gm:"+id+":mines" }],
    [{ text:"⚔️ Дуэли",callback_data:"gm:"+id+":duels" }],
    [{ text:"⬅️ Главное меню",callback_data:"gm:"+id+":home" }],
  ] } };
  await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,
    "🎮 <b>ИГРЫ GAMEbro</b>\\n━━━━━━━━━━━━━━━━\\n\\n" +
    "🎲 <b>Кубы</b> — ставка 50🌀; сумма трёх костей от 13 приносит 200–300🌀.\\n\\n" +
    "🎰 <b>Рулетка</b> — ставка 50🌀; шанс выигрыша 36%, награда 400–650🌀.\\n\\n" +
    "🎣 <b>Рыбалка</b> — ловля рыбы и улучшения.\\n\\n" +
    "💣 <b>Сапёр</b> — бесплатное поле 9×9. За победу начисляется 1 000 очков.\\n\\n" +
    "⚔️ <b>Дуэли</b> — игра с ботом или вызов игрока.",
    keyboard);
}

async function dispatchCallbackQuery(query, env) {
  const rawData = String(query?.data || "");
  const normalizedQuery = {
    ...query,
    data: normalizeLegacyCallbackData(rawData),
  };
  console.log("[callback] received", JSON.stringify({
    callbackId: query?.id || "",
    userId: String(query?.from?.id || ""),
    chatType: query?.message?.chat?.type || "inline",
    rawData: rawData.slice(0, 64),
    normalizedData: String(normalizedQuery.data || "").slice(0, 64),
  }));
  const handlers = [
    handleChatAICallback,
    async (query, env) => {
      const handled = await handleFishingCallback(query, env, awardAchievement);
      if (handled) await recordBattlePassActivities(env.shop_db, query.from.id, [
        { event: "fish", amount: 1 }, { event: "game", amount: 1 },
      ]);
      return handled;
    },
    async (query, env) => {
      const handled = await handleMinesweeperCallback(query, env);
      if (handled) await recordBattlePassActivity(env.shop_db, query.from.id, "game");
      return handled;
    },
    async (query, env) => {
      const handled = await handleMineCallback(query, env);
      if (handled) await recordBattlePassActivities(env.shop_db, query.from.id, [
        { event: "mine", amount: 1 }, { event: "game", amount: 1 },
      ]);
      return handled;
    },
    handleBattlePassCallback,
    handleMenuCallback, handleDuelCallback, handleStoreCallback,
  ];
  try {
    for (const handler of handlers) {
      if (await handler(normalizedQuery, env)) return;
    }
    await answerMenuCallback(env.BOT_TOKEN, query.id, "Эта кнопка устарела. Открой меню заново.", true);
  } catch (error) {
    console.error("Telegram button callback failed:", JSON.stringify({
      callbackId: query?.id || "",
      callbackData: String(query?.data || "").slice(0, 64),
      error: error?.message || "Unknown error",
    }));
    if (!normalizedQuery._gamebroCallbackAnswered) {
      try {
        await answerMenuCallback(env.BOT_TOKEN, query.id, "Не удалось выполнить действие. Попробуй ещё раз.", true);
      } catch (answerError) {
        console.error("Could not answer Telegram callback:", answerError?.message || "Unknown error");
      }
    }
    const destination = query.message?.chat?.type === "private"
      ? query.message.chat.id
      : query.from?.id;
    if (destination) {
      try {
        await sendMessage(env.BOT_TOKEN, destination,
          "⚠️ <b>Кнопка не выполнилась.</b>\nПопробуй ещё раз. Если ошибка повторяется, сообщи об ошибке через поддержку бота.");
      } catch (sendError) {
        console.error("Could not send callback error notice:", sendError?.message || "Unknown error");
      }
    }
  }
}

async function isChatAdministrator(token, chatId, userId) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/getChatMember", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, user_id: userId }),
  });
  const payload = await response.json();
  if (!response.ok || payload?.ok !== true) return false;
  return ["creator", "administrator"].includes(payload.result?.status);
}

async function getChatAISettings(db, chatId) {
  const id = String(chatId);
  await db.prepare(
    "INSERT OR IGNORE INTO chat_ai_settings (chat_id, enabled, model_id, agree_mode, updated_at) VALUES (?, 0, ?, 'default', ?)",
  ).bind(id, DEFAULT_CHAT_AI_MODEL, Date.now()).run();
  const settings = await db.prepare("SELECT enabled, model_id, agree_mode, persona, proactive_enabled FROM chat_ai_settings WHERE chat_id = ?")
    .bind(id).first();
  const knownModel = settings?.model_id === AUTO_CHAT_AI_MODEL ||
    CHAT_AI_MODELS.some((item) => item.id === settings?.model_id);
  if (!knownModel) {
    await db.prepare("UPDATE chat_ai_settings SET model_id = ?, agree_mode = 'default', updated_at = ? WHERE chat_id = ?")
      .bind(DEFAULT_CHAT_AI_MODEL, Date.now(), id).run();
    settings.model_id = DEFAULT_CHAT_AI_MODEL;
  }
  const normalizedPersona = normalizeChatAIPersona(settings?.persona);
  if (settings?.persona !== normalizedPersona) {
    await db.prepare("UPDATE chat_ai_settings SET persona = ?, updated_at = ? WHERE chat_id = ?")
      .bind(normalizedPersona, Date.now(), id).run();
    settings.persona = normalizedPersona;
  }
  return settings;
}

async function showChatAISettings(chat, user, env, messageId=null) {
  if (!["group", "supergroup"].includes(chat.type)) {
    await sendMessage(env.BOT_TOKEN, chat.id, "Настройки ИИ доступны только в групповых чатах.");
    return;
  }
  const settings = await getChatAISettings(env.shop_db, chat.id);
  const model = CHAT_AI_MODELS.find((item) => item.id === settings.model_id);
  const modelLabel = settings.model_id === AUTO_CHAT_AI_MODEL
    ? "Автоматический выбор"
    : (model?.label || "Неизвестная модель");
  const enabled = Number(settings.enabled) === 1;
  const proactive = Number(settings.proactive_enabled) === 1;
  const persona = CHAT_AI_PERSONAS.find((item) => item.id === settings.persona) || CHAT_AI_PERSONAS[0];
  const button = (label, action) => ({ text: label, callback_data: chatAICallbackData(user.id, action) });
  await sendOrEditMessage(env.BOT_TOKEN, chat.id, messageId,
    "⚙️ <b>Настройка ИИ чата</b>\n\n" +
    "Статус: <b>" + (enabled ? "Включён" : "Выключен") + "</b>\n" +
    "Модель: <b>" + escapeHtml(modelLabel) + "</b>\n" +
    "Характер: <b>" + escapeHtml(persona.label) + "</b>\n" +
    "Самостоятельные реплики: <b>" + (proactive ? "Включены" : "Выключены") + "</b>\n\n" +
    "ИИ не обязан упоминать GAMEbro в каждом ответе. Самостоятельные реплики редкие и включаются отдельно. При включении временно используется контекст из последних сообщений (до 1800 символов); после анализа он очищается.",
    { reply_markup: { inline_keyboard: [
      [button(enabled ? "Выключить ИИ" : "Включить ИИ", enabled ? "toggle_off" : "toggle_on")],
      [button("Смена характера", "persona")],
      [button(proactive ? "Отключить самостоятельные реплики" : "Включить самостоятельные реплики", proactive ? "proactive_off" : "proactive_on")],
      [button(settings.model_id === AUTO_CHAT_AI_MODEL ? "✓ Автовыбор модели" : "Автовыбор модели", "auto")],
      [button("Выбрать модель (16)", "models")],
    ] } });
}

async function handleChatAICallback(query, env) {
  const data = String(query?.data || "");
  if (!data.startsWith("gai:")) return false;
  const chat = query.message?.chat;
  if (!chat?.id || !["group", "supergroup"].includes(chat.type)) {
    query._gamebroCallbackAnswered = true;
    await answerMenuCallback(env.BOT_TOKEN, query.id, "Настройки доступны только в группе.", true);
    return true;
  }

  const ownedAction = parseChatAICallback(data);
  if (!ownedAction || String(query.from?.id || "") !== ownedAction.ownerId) {
    query._gamebroCallbackAnswered = true;
    await answerMenuCallback(env.BOT_TOKEN, query.id, "Это не твое", true);
    return true;
  }

  if (!await isChatAdministrator(env.BOT_TOKEN, chat.id, query.from?.id)) {
    query._gamebroCallbackAnswered = true;
    await answerMenuCallback(env.BOT_TOKEN, query.id, "Настраивать ИИ могут только администраторы этого чата.", true);
    return true;
  }

  query._gamebroCallbackAnswered = true;
  await answerMenuCallback(env.BOT_TOKEN, query.id, "Открываю…");
  await ensureSchema(env.shop_db);
  const settings = await getChatAISettings(env.shop_db, chat.id);
  const action = ownedAction.action;

  if (action === "toggle_on" || action === "toggle_off") {
    await env.shop_db.prepare(
      "UPDATE chat_ai_settings SET enabled = ?, proactive_message_count = 0, proactive_context = '', updated_at = ? WHERE chat_id = ?",
    ).bind(action === "toggle_on" ? 1 : 0, Date.now(), String(chat.id)).run();
    await showChatAISettings(chat, query.from, env, query.message.message_id);
    return true;
  }
  if (action === "proactive_on" || action === "proactive_off") {
    await env.shop_db.prepare(
      "UPDATE chat_ai_settings SET proactive_enabled = ?, proactive_message_count = 0, proactive_context = '', updated_at = ? WHERE chat_id = ?",
    ).bind(action === "proactive_on" ? 1 : 0, Date.now(), String(chat.id)).run();
    await showChatAISettings(chat, query.from, env, query.message.message_id);
    return true;
  }
  if (action === "persona") {
    const rows = [];
    for (let i = 0; i < CHAT_AI_PERSONAS.length; i += 2) {
      rows.push(CHAT_AI_PERSONAS.slice(i, i + 2).map((persona) => ({
        text: (settings.persona === persona.id ? "✓ " : "") + persona.label,
        callback_data: chatAICallbackData(query.from.id, "persona:" + persona.id),
      })));
    }
    rows.push([{ text: "⬅️ Назад", callback_data: chatAICallbackData(query.from.id, "back") }]);
    await sendOrEditMessage(env.BOT_TOKEN, chat.id, query.message.message_id,
      "🎭 <b>Смена характера ИИ</b>\n\nВыбери стиль ответов. Характер меняет только манеру общения.",
      { reply_markup: { inline_keyboard: rows } });
    return true;
  }
  if (action.startsWith("persona:")) {
    const personaId = action.slice(8);
    if (!CHAT_AI_PERSONAS.some((persona) => persona.id === personaId)) return true;
    await env.shop_db.prepare("UPDATE chat_ai_settings SET persona = ?, updated_at = ? WHERE chat_id = ?")
      .bind(personaId, Date.now(), String(chat.id)).run();
    await showChatAISettings(chat, query.from, env, query.message.message_id);
    return true;
  }
  if (action === "auto" || action === "mode") {
    await env.shop_db.prepare("UPDATE chat_ai_settings SET model_id = ?, agree_mode = 'default', updated_at = ? WHERE chat_id = ?")
      .bind(AUTO_CHAT_AI_MODEL, Date.now(), String(chat.id)).run();
    await showChatAISettings(chat, query.from, env, query.message.message_id);
    return true;
  }
  if (action === "models") {
    const rows = [];
    for (let i = 0; i < CHAT_AI_MODELS.length; i += 2) {
      rows.push(CHAT_AI_MODELS.slice(i, i + 2).map((model) => ({
        text: (settings.model_id === model.id ? "✓ " : "") + model.label,
        callback_data: chatAICallbackData(query.from.id, "model:" + CHAT_AI_MODELS.indexOf(model)),
      })));
    }
    rows.push([{ text: "✓ Автовыбор", callback_data: chatAICallbackData(query.from.id, "auto") }]);
    rows.push([{ text: "⬅️ Назад", callback_data: chatAICallbackData(query.from.id, "back") }]);
    await sendOrEditMessage(env.BOT_TOKEN, chat.id, query.message.message_id, "🧠 <b>Выбери одну из 16 моделей</b>", {
      reply_markup: { inline_keyboard: rows },
    });
    return true;
  }
  if (action.startsWith("model:")) {
    const index = Number(action.slice(6));
    const model = CHAT_AI_MODELS[index];
    if (!model) return true;
    await env.shop_db.prepare("UPDATE chat_ai_settings SET model_id = ?, updated_at = ? WHERE chat_id = ?")
      .bind(model.id, Date.now(), String(chat.id)).run();
    await showChatAISettings(chat, query.from, env, query.message.message_id);
    return true;
  }
  if (action === "back") {
    await showChatAISettings(chat, query.from, env, query.message.message_id);
    return true;
  }
  return true;
}


async function handleGroupAIMessage(message, env, rawText) {
  const settings = await getChatAISettings(env.shop_db, message.chat.id);
  const senderTag = formatGroupSender(message.from);
  if (Number(settings.enabled) !== 1) return;
  if (!env.AI) {
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      senderTag + "\nИИ недоступен: проверь привязку Workers AI (AI) в настройках Worker.");
    return;
  }
  const promptText = rawText
    .replace(/^(?:бот|гейм\s*бро|гей\s*бро)(?:[\s,:!?—-]+|$)/i, "")
    .replace(/(?:^|\s)(?:гейм\s*бро|гей\s*бро)(?=$|[\s,:!?—-])/ig, " ")
    .replace(/^\/ai(?:@\w+)?(?:\s+|$)/i, "")
    .replace(/^\/search(?:@\w+)?(?:\s+|$)/i, "")
    .trim();
  if (!promptText) return;

  const models = selectChatAIModels(settings.model_id, promptText);
  if (!models.length) {
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      senderTag + "\nВыбранная модель не найдена. Открой «настройки бота» и выбери «Автовыбор модели».");
    return;
  }

  const asksOwnGameState = asksAboutOwnPlayerState(promptText);
  let playerState = "";
  try {
    const history = await getChatAIMemory(env.shop_db, message.chat.id, message.from.id);
    const webSearch = shouldSearchWeb(rawText, promptText)
      ? await searchInternet(env.AI, promptText)
      : null;
    if (webSearch && !webSearch.items?.length) {
      await sendMessage(env.BOT_TOKEN, message.chat.id,
        senderTag + "\n🔎 Не удалось получить результаты поиска. " +
        escapeHtml(webSearch.error || "Попробуй повторить запрос позже."));
      return;
    }
    if (asksOwnGameState) {
      try {
        playerState = await getPlayerAIContext(env.shop_db, message.from.id);
      } catch (contextError) {
        console.error("GAMEbro player context failed:", contextError?.message || "Unknown error");
      }
    }
    const generated = await runChatAIWithProgress(env, message, senderTag, models, history, promptText, {
      displayName: [message.from?.first_name, message.from?.last_name].filter(Boolean).join(" "),
      username: message.from?.username,
      playerState,
      persona: settings.persona,
      question: promptText,
      webResults: webSearch?.items || [],
    });
    const answer = sanitizeAIResponse(generated.answer);
    const sourceFooter = webSearch?.items?.length
      ? "\n\nИсточники:\n" + webSearch.items.map((item) => item.url).filter(Boolean).join("\n")
      : webSearch?.error ? "\n\nПоиск в интернете не сработал: " + webSearch.error : "";
    await env.shop_db.prepare(
      "INSERT INTO chat_ai_messages (chat_id, user_id, role, content, created_at) VALUES (?, ?, 'user', ?, ?)",
    ).bind(String(message.chat.id), String(message.from.id), promptText.slice(0, 3000), Date.now()).run();
    await env.shop_db.prepare(
      "INSERT INTO chat_ai_messages (chat_id, user_id, role, content, created_at) VALUES (?, ?, 'assistant', ?, ?)",
    ).bind(String(message.chat.id), String(message.from.id), answer.slice(0, 4000), Date.now()).run();
    await env.shop_db.prepare(
      "DELETE FROM chat_ai_messages WHERE chat_id = ? AND user_id = ? AND id NOT IN (SELECT id FROM chat_ai_messages WHERE chat_id = ? AND user_id = ? ORDER BY id DESC LIMIT 20)",
    ).bind(String(message.chat.id), String(message.from.id), String(message.chat.id), String(message.from.id)).run();
    await sendMessage(env.BOT_TOKEN, message.chat.id, senderTag + "\n" + escapeHtml((answer + sourceFooter).slice(0, 4000)), {
      ...(message.message_id ? { reply_to_message_id: message.message_id } : {}),
    });
  } catch (error) {
    console.error("Cloudflare chat AI failed:", JSON.stringify({
      chatId: String(message.chat.id),
      modelMode: settings.model_id,
      error: error?.message || "Unknown error",
    }));
    const stateFallback = buildPlayerStateFallback(promptText, playerState) ||
      (asksOwnGameState ? "Не удалось прочитать игровые данные из базы. Я не буду угадывать баланс, предметы или эффекты; попробуй повторить запрос позже." : null);
    const knowledgeFallback = getGamebroKnowledge(promptText, 3);
    const fallbackAnswer = stateFallback ||
      (knowledgeFallback ? "По справке GAMEbro:\n" + knowledgeFallback : null) ||
      "ИИ временно не смог ответить: все доступные модели завершились ошибкой. Попробуй ещё раз позже.";
    await sendMessage(env.BOT_TOKEN, message.chat.id,
      senderTag + "\n" + escapeHtml(fallbackAnswer));
  }
}

function shouldSearchWeb(rawText, promptText) {
  return /^\/search(?:@\w+)?(?:\s|$)/i.test(String(rawText || "")) ||
    /(?:найди|поищи|проверь|посмотри|узнай).{0,35}(?:в интернете|в сети|онлайн|в вебе)|(?:поиск в интернете|загугли|свежие новости)/i.test(String(promptText || ""));
}

async function searchInternet(ai, query) {
  const restrictedTopic = /(?:оруж|пистолет|винтов|автомат|боеприпас|патрон|взрывчат|нож|кастет|тазер|перцовый баллон|наркот|марихуан|каннабис|кокаин|метамфетамин|табак|вейп|алкогол|казино|ставк|букмекер|рулетк|покер|самоповрежден|суицид)/i;
  const restrictedIntent = /(?:найди|поищи|где купить|купить|заказать|достать|приобрести|как использовать|как сделать|обойти возраст|без проверки)/i;
  if (restrictedTopic.test(String(query || "")) && restrictedIntent.test(String(query || ""))) {
    return { items: [], error: "Поиск по этому запросу недоступен. Я могу помочь только с безопасной общей информацией." };
  }
  let cloudflareError = "";
  if (typeof ai?.websearch === "function") {
    try {
      const response = await ai.websearch({ gatewayId: "default", query: String(query || "").slice(0, 1024), limit: 5 });
      if (response?.ok) {
        const payload = await response.json();
        const candidates = payload?.results || payload?.items || payload?.data || payload?.web?.results || [];
        const items = (Array.isArray(candidates) ? candidates : []).slice(0, 5).map((item) => ({
          title: String(item?.title || item?.name || "Источник").slice(0, 180),
          url: String(item?.url || item?.link || "").slice(0, 1000),
          description: String(item?.description || item?.snippet || item?.content || "").slice(0, 700),
        })).filter((item) => /^https?:\/\//i.test(item.url));
        if (items.length) return { items };
      } else {
        cloudflareError = "Cloudflare Web Search вернул HTTP " + (response?.status || "ошибку") + ".";
      }
    } catch (error) {
      cloudflareError = String(error?.message || "Cloudflare Web Search недоступен.").slice(0, 180);
    }
  } else {
    cloudflareError = "Cloudflare Web Search API недоступен.";
  }

  // Keyless RSS fallback. It avoids HTML scraping, which can return a consent/challenge page.
  try {
    const fallback = await searchBingRss(String(query || "").slice(0, 300));
    if (fallback.length) return { items: fallback };
  } catch (error) {
    console.warn("GAMEbro Bing RSS fallback failed:", error?.message || "Unknown error");
  }

  // Secondary fallback retained in case the RSS endpoint is unavailable.
  try {
    const fallback = await searchDuckDuckGo(String(query || "").slice(0, 300));
    if (fallback.length) return { items: fallback };
  } catch (error) {
    console.warn("GAMEbro DuckDuckGo fallback failed:", error?.message || "Unknown error");
  }

  if (/HTTP 402/.test(cloudflareError)) {
    return {
      items: [],
      error: "Cloudflare Web Search вернул HTTP 402: для основного поиска нужны AI Gateway credits или настроенный ключ поискового провайдера. Резервные источники сейчас тоже недоступны.",
    };
  }
  return { items: [], error: cloudflareError + " Резервные источники тоже не вернули результаты." };
}

async function searchBingRss(query) {
  const params = new URLSearchParams({ q: query, format: "rss", mkt: "ru-RU", setlang: "ru-RU" });
  const response = await fetch("https://www.bing.com/search?" + params.toString(), {
    headers: {
      "accept": "application/rss+xml, application/xml, text/xml;q=0.9",
      "user-agent": "Mozilla/5.0 (compatible; GAMEbroBot/1.0)",
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Bing RSS HTTP " + response.status);
  return parseBingRssResults(await response.text());
}

export function parseBingRssResults(xml) {
  const source = String(xml || "");
  const results = [];
  const itemPattern = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  const readTag = (item, tag) => {
    const match = item.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i"));
    if (!match) return "";
    const raw = match[1].replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1");
    return decodeSearchHtml(raw.replace(/<[^>]*>/g, " "));
  };
  let match;
  while ((match = itemPattern.exec(source)) && results.length < 5) {
    const title = readTag(match[1], "title").slice(0, 180);
    const url = readTag(match[1], "link").trim();
    const description = readTag(match[1], "description").slice(0, 700);
    if (title && /^https?:\/\//i.test(url)) {
      results.push({ title, url: url.slice(0, 1000), description });
    }
  }
  return results;
}

async function searchDuckDuckGo(query) {
  const endpoint = "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query);
  const response = await fetch(endpoint, {
    headers: {
      "accept": "text/html",
      "user-agent": "Mozilla/5.0 (compatible; GAMEbroBot/1.0; +https://t.me/)"
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("DuckDuckGo HTTP " + response.status);
  const html = await response.text();
  const results = [];
  const pattern = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = pattern.exec(html)) && results.length < 5) {
    let url = decodeSearchHtml(match[1]);
    if (url.startsWith("//")) url = "https:" + url;
    try {
      const parsed = new URL(url);
      const redirect = parsed.searchParams.get("uddg");
      if (redirect) url = redirect;
    } catch {}
    if (!/^https?:\/\//i.test(url)) continue;
    const title = decodeSearchHtml(match[2].replace(/<[^>]*>/g, " ")).slice(0, 180);
    const after = html.slice(pattern.lastIndex, pattern.lastIndex + 1200);
    const snippetMatch = after.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/[^>]+>/i);
    const description = snippetMatch
      ? decodeSearchHtml(snippetMatch[1].replace(/<[^>]*>/g, " ")).slice(0, 700)
      : "";
    if (title) results.push({ title, url: url.slice(0, 1000), description });
  }
  return results;
}

function decodeSearchHtml(value) {
  return String(value || "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ").trim();
}

function formatWebSearchResults(items) {
  return items.map((item, index) =>
    (index + 1) + ". " + item.title + "\nURL: " + item.url + "\n" + item.description
  ).join("\n\n").slice(0, 5000);
}

async function runChatAIWithProgress(env, message, senderTag, models, history, promptText, context = {}) {
  let progressMessage = null;
  let timer = null;
  let finished = false;
  let statusIndex = 0;
  let pendingEdit = Promise.resolve();
  const statuses = ["🧠 Анализирую запрос…", "💻 Обрабатываю информацию…", "✏️ Формирую ответ…"];

  if (!context.silentProgress) {
    try {
      progressMessage = await sendMessage(env.BOT_TOKEN, message.chat.id, senderTag + "\n✏️ Подготавливаю запрос…");
    } catch (error) {
      console.warn("Could not send AI progress message:", error?.message || "Unknown error");
    }
  }

  if (progressMessage?.message_id) {
    const scheduleNext = () => {
      timer = setTimeout(() => {
        if (finished) return;
        const status = statuses[statusIndex % statuses.length];
        statusIndex += 1;
        pendingEdit = pendingEdit.then(() =>
          sendOrEditMessage(env.BOT_TOKEN, message.chat.id, progressMessage.message_id, senderTag + "\n" + status)
        ).catch((error) => {
          console.warn("Could not update AI progress message:", error?.message || "Unknown error");
        });
        scheduleNext();
      }, 1300);
    };
    scheduleNext();
  }

  try {
    let lastError = null;
    for (const model of models) {
      try {
        const result = await env.AI.run(model.id, {
          messages: [
            { role: "system", content: buildGamebroSystemPrompt(model, {
              username: context.username,
              displayName: context.displayName,
              telegramId: message.from?.id,
              creatorTelegramId: env.CREATOR_TELEGRAM_ID,
              playerState: context.playerState,
              persona: context.persona,
              question: context.question || promptText,
            }) },
            ...history,
            ...(context.webResults?.length ? [{ role: "system", content: "Свежие результаты веб-поиска. Используй только сведения из них, когда отвечаешь о текущих фактах; в конце ответа перечисли ссылки на подходящие источники.\n" + formatWebSearchResults(context.webResults) }] : []),
            { role: "user", content: promptText.slice(0, 3000) },
          ],
          max_tokens: 350,
          temperature: 0.7,
        });
        const answer = extractAIResponseText(result);
        return { answer, model };
      } catch (error) {
        lastError = error;
        console.warn("GAMEbro AI model failed; trying fallback:", JSON.stringify({
          model: model.id,
          error: error?.message || "Unknown error",
        }));
      }
    }
    throw lastError || new Error("No AI model returned a response.");
  } finally {
    finished = true;
    if (timer !== null) clearTimeout(timer);
    await pendingEdit;
    if (progressMessage?.message_id) {
      try {
        await deleteTelegramMessage(env.BOT_TOKEN, message.chat.id, progressMessage.message_id);
      } catch (error) {
        console.warn("Could not remove AI progress message:", error?.message || "Unknown error");
      }
    }
  }
}

async function deleteTelegramMessage(token, chatId, messageId) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/deleteMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, message_id: messageId }),
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true) {
    throw new Error(result?.description || "Telegram deleteMessage failed.");
  }
}

function extractAIResponseText(result) {
  const candidates = [
    result?.response,
    result?.choices?.[0]?.message?.content,
    result?.result?.response,
    result?.output_text,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
    if (Array.isArray(candidate)) {
      const joined = candidate.map((part) => typeof part === "string" ? part : part?.text || "").join("").trim();
      if (joined) return joined;
    }
  }
  if (result?.error || (Array.isArray(result?.errors) && result.errors.length)) {
    throw new Error("Cloudflare AI error: " + JSON.stringify(result.error || result.errors).slice(0, 500));
  }
  throw new Error("Cloudflare AI returned an empty or unsupported response");
}

function formatGroupSender(user) {
  const id = String(user?.id || "");
  const name = user?.username
    ? "@" + escapeHtml(user.username)
    : escapeHtml([user?.first_name, user?.last_name].filter(Boolean).join(" ") || "Игрок");
  const href = user?.username
    ? "https://t.me/" + encodeURIComponent(user.username)
    : "tg://user?id=" + encodeURIComponent(id);
  return "👤 <a href=\"" + href + "\">" + name + "</a>";
}

async function handleMenuCallback(query,env) {
  const data = String(query?.data || "");
  if (!data.startsWith("gm:")) return false;
  const [,ownerId,action] = data.split(":");
  if (String(query.from?.id || "") !== ownerId) {
    query._gamebroCallbackAnswered = true;
    await answerMenuCallback(env.BOT_TOKEN,query.id,"Это не твое",true);
    return true;
  }
  query._gamebroCallbackAnswered = true;
  await answerMenuCallback(env.BOT_TOKEN,query.id,"Открываю…");
  const message = query.message;
  if (!message?.chat?.id) return true;
  const fakeMessage = { chat: message.chat, from: query.from, text: "", editMessageId: message.message_id };
  try {
    await ensureSchema(env.shop_db);
    await ensureUser(env.shop_db,query.from);
    if (["cubes","roulette","mines"].includes(action)) await recordBattlePassActivity(env.shop_db,query.from.id,"game");
    if (action === "fishing") await recordBattlePassActivities(env.shop_db,query.from.id,[{event:"fish",amount:1},{event:"game",amount:1}]);
    if (action === "duel_bot" || action === "duel_player") await recordBattlePassActivities(env.shop_db,query.from.id,[{event:"duel",amount:1},{event:"game",amount:1}]);
    switch (action) {
      case "home":
        await handleMainMenu(fakeMessage,query.from,env);
        break;
      case "home_from_duel":
        fakeMessage.editMessageId = null;
        await handleMainMenu(fakeMessage,query.from,env);
        break;
      case "profile":
        await recordBattlePassActivity(env.shop_db,query.from.id,"profile");
        await handleProfile(fakeMessage,query.from,env);
        break;
      case "pass":
        await sendBattlePassView(env,message.chat.id,query.from.id,message.message_id,"pass");
        break;
      case "shop":
        fakeMessage.text = "магазин";
        await handleStoreMessage(fakeMessage,env);
        break;
      case "inventory":
        fakeMessage.text = "инвентарь";
        await handleStoreMessage(fakeMessage,env);
        break;
      case "achievements":
        await handleAchievements(fakeMessage,env,false);
        break;
      case "my_achievements":
        await handleAchievements(fakeMessage,env,true);
        break;
      case "top":
        await handleTop(fakeMessage,env);
        break;
      case "help":
        await handleHelp(fakeMessage,env);
        break;
      case "promo":
        await startPromoSession(fakeMessage, query.from, env);
        break;
      case "daily_promos":
        await handleDailyPromoList(fakeMessage, env);
        break;
      case "games":
        await showGamesMenu(fakeMessage,query.from,env);
        break;
      case "cubes":
        fakeMessage.text = "кубы";
        await handleCubesMessage(fakeMessage,env);
        break;
      case "roulette":
        fakeMessage.text = "рулетка";
        await handleRouletteMessage(fakeMessage,env);
        break;
      case "fishing":
        await ensureStoreSchema(env.shop_db);
        fakeMessage.text = "рыбалка";
        await handleFishingMessage(fakeMessage,env,awardAchievement);
        break;
      case "mines":
        fakeMessage.text = "сапёр";
        await handleMinesweeperMessage(fakeMessage,env);
        break;
      case "duels":
        await showDuelMenu(fakeMessage,query.from,env);
        break;
      case "duel_bot":
        if (message.chat.type !== "private") {
          const botUsername = await getBotUsername(env);
          await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.message_id,
            "🤖 <b>Дуэль с ботом</b>\n\nЭта дуэль проходит в личном чате. Открой его и напиши <code>дуэль на мечах</code>.",
            { reply_markup:{ inline_keyboard:[
              [{ text:"📩 Открыть личный чат с GAMEbro",url:"https://t.me/"+botUsername }],
              [{ text:"⬅️ Арена дуэлей",callback_data:"gm:"+query.from.id+":duels" }],
            ] } });
        } else {
          fakeMessage.text = "дуэль на мечах";
          await handleDuelMessage(fakeMessage,env);
        }
        break;
      case "duel_stats":
        fakeMessage.text = "дуэль стата";
        await handleDuelMessage(fakeMessage,env);
        break;
      case "duel_top":
        fakeMessage.text = "топ дуэлей";
        await handleDuelMessage(fakeMessage,env);
        break;
      case "duel_player":
        await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.message_id,
          "👥 <b>Дуэль с игроком</b>\n\nВ групповом чате ответь на сообщение соперника текстом <code>дуэль</code>.\n\nПеред принятием вызова оба игрока должны открыть личный чат с ботом и отправить /start.",
          { reply_markup:{ inline_keyboard:[[{ text:"⬅️ Арена дуэлей",callback_data:"gm:"+query.from.id+":duels" }],[{ text:"Главное меню",callback_data:"gm:"+query.from.id+":home" }]] } });
        break;
      default:
        await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.message_id,
          "🔄 Эта кнопка из старого меню. Вот актуальная навигация:",mainMenuKeyboard(query.from.id));
    }
  } catch (error) {
    console.error("Menu callback failed:",error?.message || "Unknown error");
    await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.message_id,"⚠️ Не удалось открыть раздел. Попробуй ещё раз или отправь /start.",mainMenuKeyboard(query.from.id));
  }
  return true;
}

async function showDuelMenu(message,user,env) {
  const id = String(user.id);
  const button = (label,action) => ({ text:label, callback_data:"gm:" + id + ":" + action });
  await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,
    "⚔️ <b>АРЕНА ДУЭЛЕЙ</b>\n\nВыбери режим боя.\n\n🤖 С ботом можно сразиться в личном чате.\n👥 Для вызова игрока ответь на его сообщение в группе словом «дуэль».",
    { reply_markup:{ inline_keyboard:[
      [button("🤖 Дуэль с ботом","duel_bot")],
      [button("👥 Вызвать игрока","duel_player")],
      [button("📊 Моя статистика","duel_stats"),button("🏆 Топ дуэлей","duel_top")],
      [button("⬅️ Главное меню","home")],
    ] } });
}

async function answerMenuCallback(token,callbackId,text="",alert=false) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/answerCallbackQuery",{
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({callback_query_id:callbackId,text:String(text).slice(0,190),show_alert:Boolean(alert)}),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error("Telegram callback response was unreadable."); }
  if (!response.ok || result?.ok !== true) throw new Error("Telegram callback failed: " + (result?.description || response.status));
}

async function handleHelp(message,env) {
  const text =
    "🎮 <b>GAMEbro · СПРАВОЧНИК КОМАНД</b>\n" +
    "━━━━━━━━━━━━━━━━━━━━\n\n" +
    "💰 <b>ЭКОНОМИКА</b>\n" +
    "💼 <code>работать</code> — получить 100–300🌀 и бонусы\n" +
    "👤 <code>профиль</code> — баланс, статус и статистика\n" +
    "🎁 <code>передать очки 100</code> — передать очки ответом на сообщение\n" +
    "🎁 <code>передать очки 100 @username</code> — перевод по username\n" +
    "📊 <code>топ</code> — рейтинг игроков\n\n" +
    "🛍️ <b>МАГАЗИН И ПРЕДМЕТЫ</b>\n" +
    "🛒 <code>магазин</code> — товары, VIP, подарки и боксы\n" +
    "🎒 <code>инвентарь</code> — твои предметы\n" +
    "🧩 <code>использовать предмет N</code> — применить предмет из слота N\n" +
    "↩️ <code>снять перк</code> — снять экипированный перк\n" +
    "🎫 <code>промокод</code> — активировать код\n" +
    "🎁 <code>промокоды дня</code> — посмотреть ежедневные коды\n\n" +
    "🎄 <code>/battlepass</code> — таймер открытия боевого пропуска (30 ячеек)\n\n" +
    "🎮 <b>ИГРЫ</b>\n" +
    "🎲 <code>кубы</code> — игра в кости\n" +
    "🎰 <code>рулетка</code> — игровая рулетка\n" +
    "🎣 <code>рыбалка</code> — ловля рыбы и улучшение снастей\n" +
    "💣 <code>сапёр</code> — поле 9×9\n" +
    "⛏️ <code>шахта</code> — добыча ресурсов и улучшение инструментов\n\n" +
    "🏆 <b>ДОСТИЖЕНИЯ И ДУЭЛИ</b>\n" +
    "🏆 <code>ачивки</code> — список достижений\n" +
    "🏅 <code>мои ачивки</code> — уже полученные достижения\n" +
    "⚔️ <code>дуэль</code> — вызвать игрока ответом на его сообщение\n" +
    "🤖 <code>дуэль на мечах</code> — сразиться с ботом в личном чате\n" +
    "📊 <code>дуэль стата</code> — твоя статистика дуэлей\n" +
    "🥇 <code>топ дуэлей</code> — рейтинг дуэлей группы\n\n" +
    "⚙️ <b>ПРОФИЛЬ И ИИ</b>\n" +
    "📝 <code>+описание текст</code> — изменить описание профиля\n" +
    "🧠 <code>стереть память</code> — очистить свои воспоминания ИИ\n" +
    "⚙️ <code>настройки бота</code> — настройки ИИ группы (для администраторов)\n" +
    "🔎 <code>/search запрос</code> — поиск информации через ИИ\n\n" +
    "━━━━━━━━━━━━━━━━━━━━\n" +
    "💡 Напиши <code>меню</code>, чтобы открыть навигацию с кнопками.";
  const keyboard = message.chat.type === "private" ? mainMenuKeyboard(message.from.id) : {};
  if (message.chat.type !== "private") {
    await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,text + "\n\n📩 Личные разделы доступны после запуска бота через /start.",keyboard);
  } else {
    await sendOrEditMessage(env.BOT_TOKEN,message.chat.id,message.editMessageId,text,keyboard);
  }
}

async function handleTransfer(message,user,env,match) {
  if(!match) {
    await sendMessage(env.BOT_TOKEN,message.chat.id,
      "❌ Формат: <code>передать очки 100</code> (ответом на сообщение) или <code>передать очки 100 @username</code>.");
    return;
  }
  const amount=Number(match[1]);
  if(!Number.isSafeInteger(amount)||amount<=0||amount>1000000000) {
    await sendMessage(env.BOT_TOKEN,message.chat.id,"❌ Сумма должна быть от 1 до 1 000 000 000🌀.");
    return;
  }
  let recipientId=null,recipientName="Игрок";
  const replied=message.reply_to_message?.from;
  if(replied&&!replied.is_bot) {
    recipientId=String(replied.id);
    recipientName=[replied.first_name,replied.last_name].filter(Boolean).join(" ")||"Игрок";
  } else if(match[2]) {
    const found=await env.shop_db.prepare(
      "SELECT telegram_id,display_name,username FROM users WHERE username=? COLLATE NOCASE",
    ).bind(match[2]).first();
    if(found) { recipientId=String(found.telegram_id); recipientName=found.username?"@"+found.username:found.display_name||"Игрок"; }
  }
  if(!recipientId||recipientId===String(user.id)) {
    await sendMessage(env.BOT_TOKEN,message.chat.id,"❌ Укажи другого зарегистрированного игрока.");
    return;
  }
  const exists=await env.shop_db.prepare("SELECT telegram_id FROM users WHERE telegram_id=?")
    .bind(recipientId).first();
  if(!exists) {
    await sendMessage(env.BOT_TOKEN,message.chat.id,"❌ Получатель ещё не запускал GAMEbro. Пусть отправит /start.");
    return;
  }

  const transfer=await env.shop_db.prepare(
    "UPDATE users SET " +
      "balance=CASE WHEN telegram_id=? THEN balance-? WHEN telegram_id=? THEN balance+? ELSE balance END, " +
      "transfer_count=CASE WHEN telegram_id=? THEN transfer_count+1 ELSE transfer_count END " +
    "WHERE telegram_id IN (?,?) " +
      "AND EXISTS (SELECT 1 FROM users WHERE telegram_id=? AND balance>=?)",
  ).bind(
    String(user.id),amount,recipientId,amount,String(user.id),
    String(user.id),recipientId,String(user.id),amount,
  ).run();

  if(Number(transfer.meta?.changes||0)!==2) {
    const sender=await env.shop_db.prepare("SELECT balance FROM users WHERE telegram_id=?").bind(String(user.id)).first();
    await sendMessage(env.BOT_TOKEN,message.chat.id,"❌ Недостаточно очков или получатель больше не найден. Баланс: <b>"+formatNumber(sender?.balance||0)+"🌀</b>.");
    return;
  }

  const sender=await env.shop_db.prepare("SELECT balance,transfer_count FROM users WHERE telegram_id=?")
    .bind(String(user.id)).first();
  await sendMessage(env.BOT_TOKEN,message.chat.id,
    "🎁 Передано <b>"+formatNumber(amount)+"🌀</b> игроку <b>"+escapeHtml(recipientName)+"</b>.\n"+
    "💰 Твой баланс: <b>"+formatNumber(sender?.balance||0)+"🌀</b>");

  for(const [n,id] of [[1,"transfer_1"],[10,"transfer_10"],[50,"transfer_50"],[100,"transfer_100"],[500,"transfer_500"]]) {
    if(Number(sender?.transfer_count||0)>=n) await awardAchievement(env,user.id,id,message.chat.id);
  }
  await checkBalanceAchievements(env.shop_db,user.id,message.chat.id,env);
  await checkBalanceAchievements(env.shop_db,recipientId,message.chat.id,env);
  try {
    await sendMessage(env.BOT_TOKEN,recipientId,
      "🎁 Тебе передали <b>"+formatNumber(amount)+"🌀</b> от <b>"+escapeHtml(message.from.first_name||"Игрок")+"</b>.");
  } catch {}
}

async function handleTop(message, env) {
  const result = await env.shop_db.prepare(
    "SELECT display_name, username, balance FROM users " +
    "ORDER BY balance DESC, work_count DESC, display_name COLLATE NOCASE ASC LIMIT 10",
  ).all();

  const players = result.results || [];
  if (players.length === 0) {
    await sendOrEditMessage(
      env.BOT_TOKEN,
      message.chat.id,
      message.editMessageId,
      "🏆 <b>ТОП ИГРОКОВ</b>\nПока игроков нет.",
      mainMenuKeyboard(message.from.id),
    );
    return;
  }

  const lines = players.map((player, index) => {
    const name = escapeHtml(player.display_name || "Игрок");
    const username = player.username ? " (@" + escapeHtml(player.username) + ")" : "";
    return (index + 1) + ". <b>" + name + "</b>" + username +
      " — " + formatNumber(player.balance) + "🌀";
  });

  await sendOrEditMessage(
    env.BOT_TOKEN,
    message.chat.id,
    message.editMessageId,
    "🏆 <b>ТОП ИГРОКОВ GAMEbro</b>\n\n" + lines.join("\n"),
    mainMenuKeyboard(message.from.id),
  );
}

async function sendOrEditMessage(token,chatId,messageId,text,extra={}) {
  if(!messageId) return await sendMessage(token,chatId,text,extra);
  const response=await fetch("https://api.telegram.org/bot"+token+"/editMessageText",{
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({chat_id:chatId,message_id:Number(messageId),text,parse_mode:"HTML",disable_web_page_preview:true,...extra}),
  });
  let result;
  try { result=await response.json(); } catch { throw new Error("Telegram editMessageText returned an unreadable response."); }
  if(!response.ok || result?.ok!==true) {
    if(String(result?.description||"").toLowerCase().includes("message is not modified")) return null;
    throw new Error("Telegram editMessageText failed: "+(result?.description||response.status));
  }
  return result.result;
}

async function maybeAnnounceBattlePassOpen(env) {
  if (Date.now() < BATTLE_PASS_OPENS_AT) return;
  const claim = await env.shop_db.prepare(
    "INSERT OR IGNORE INTO app_state (key, value) VALUES ('battle_pass_open_announcement', 'sending')",
  ).run();
  if (!Number(claim.meta?.changes || 0)) return;
  try {
    const result = await broadcastToKnownChats(
      env,
      "🎄 Зимний боевой пропуск GAMEbro открыт!\n\nОткрывай 30 ячеек за снежинки. За каждую работу начисляется +50❄.\nКоманда: батл пасс",
    );
    await env.shop_db.prepare(
      "UPDATE app_state SET value = ? WHERE key = 'battle_pass_open_announcement'",
    ).bind("sent:" + result.sent + ":failed:" + result.failed).run();
  } catch (error) {
    await env.shop_db.prepare("DELETE FROM app_state WHERE key = 'battle_pass_open_announcement'").run();
    throw error;
  }
}

async function broadcastToKnownChats(env, text) {
  const result = await env.shop_db.prepare(
    "SELECT chat_id FROM known_chats WHERE active = 1 ORDER BY chat_id",
  ).all();
  const chats = result.results || [];
  let sent = 0;
  let failed = 0;
  for (let offset = 0; offset < chats.length; offset += 20) {
    const batch = chats.slice(offset, offset + 20);
    const outcomes = await Promise.all(batch.map(async (row) => {
      const chatId = String(row.chat_id);
      try {
        const response = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/sendMessage", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
        });
        let payload;
        try { payload = await response.json(); } catch { payload = null; }
        if (!response.ok || payload?.ok !== true) {
          const description = String(payload?.description || "");
          if (/blocked|chat not found|kicked|deactivated|not enough rights/i.test(description)) {
            await env.shop_db.prepare("UPDATE known_chats SET active = 0 WHERE chat_id = ?").bind(chatId).run();
          }
          return false;
        }
        return true;
      } catch (error) {
        console.error("Broadcast failed for chat", chatId, error?.message || "Unknown error");
        return false;
      }
    }));
    for (const ok of outcomes) if (ok) sent += 1; else failed += 1;
  }
  return { sent, failed, total: chats.length };
}

async function sendMessage(token, chatId, text, extra = {}) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...extra,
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
  return result.result;
}

function randomPromoCode(length = 12) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const limit = 256 - (256 % alphabet.length);
  let code = "";
  const bytes = new Uint8Array(Math.max(32, length * 2));
  while (code.length < length) {
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte >= limit) continue;
      code += alphabet[byte % alphabet.length];
      if (code.length === length) break;
    }
  }
  return code;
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
