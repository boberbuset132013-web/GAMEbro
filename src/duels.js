const DUEL_TTL_SECONDS = 5 * 60;
const duelSchemaInitialization = new WeakMap();
const DUEL_HP_MAX = 100;
const DUEL_HEAL_AMOUNT = 35;
const DUEL_HEALS_PER_PLAYER = 3;

export async function ensureDuelSchema(db) {
  let pending = duelSchemaInitialization.get(db);
  if (!pending) {
    pending = initializeDuelSchema(db);
    duelSchemaInitialization.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    duelSchemaInitialization.delete(db);
    throw error;
  }
}

async function initializeDuelSchema(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS duel_invites (" +
      "invite_id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, from_id TEXT NOT NULL, to_id TEXT NOT NULL, " +
      "from_name TEXT NOT NULL, to_name TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', " +
      "created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS duel_sessions (" +
      "game_id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, p1_id TEXT NOT NULL, p2_id TEXT NOT NULL, " +
      "p1_name TEXT NOT NULL, p2_name TEXT NOT NULL, state_json TEXT NOT NULL, turn_user_id TEXT NOT NULL, " +
      "revision INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT 'active', is_private INTEGER NOT NULL DEFAULT 0, " +
      "group_message_id INTEGER, turn_prompt_message_id INTEGER, expires_at INTEGER NOT NULL, " +
      "created_at INTEGER NOT NULL)",
  ).run();
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS duel_stats (" +
      "chat_id TEXT NOT NULL, telegram_id TEXT NOT NULL, wins INTEGER NOT NULL DEFAULT 0, " +
      "losses INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (chat_id, telegram_id))",
  ).run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_duel_sessions_p1 ON duel_sessions(p1_id, status)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_duel_sessions_p2 ON duel_sessions(p2_id, status)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_duel_invites_pending ON duel_invites(to_id, status, expires_at)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_duel_stats_chat ON duel_stats(chat_id, wins DESC, losses ASC)").run();
}

export function isDuelMessage(text) {
  const value = String(text || "").trim().toLowerCase();
  return value === "дуэль" || value === "дуэль на мечах" ||
    value === "дуэль стата" || value === "дуэль статистика" ||
    value === "топ дуэлей" || value === "дуэли";
}

export async function handleDuelMessage(message, env) {
  const text = String(message?.text || "").trim().toLowerCase();
  if (!isDuelMessage(text)) return false;

  await ensureDuelSchema(env.shop_db);
  const userId = String(message.from.id);
  await ensureDuelUser(env.shop_db, message.from);

  if (text === "дуэль стата" || text === "дуэль статистика" || text === "дуэли") {
    await sendStats(env, message.chat.id, userId, message.editMessageId);
    return true;
  }
  if (text === "топ дуэлей") {
    await sendTop(env, message.chat.id, message.editMessageId, userId);
    return true;
  }

  const busy = await findBusyPlayer(env.shop_db, userId);
  if (busy) {
    await sendOrEditTelegram(env.BOT_TOKEN,message.chat.id,message.editMessageId,
      "Сейчас у тебя уже есть активная дуэль или приглашение.",duelNavigationKeyboard(userId));
    return true;
  }

  if (message.chat.type === "private") {
    await startBotDuel(message, env);
    return true;
  }

  const target = message.reply_to_message?.from;
  if (!target || target.is_bot || String(target.id) === userId) {
    await sendTelegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: message.chat.id,
      text: "Чтобы вызвать игрока, ответь на его сообщение словом «дуэль» или «дуэль на мечах».",
    });
    return true;
  }

  await ensureDuelUser(env.shop_db, target);
  const targetId = String(target.id);
  if (await findBusyPlayer(env.shop_db, targetId)) {
    await sendTelegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: message.chat.id,
      text: "У выбранного игрока уже есть активная дуэль или приглашение.",
    });
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  const inviteId = crypto.randomUUID();
  const fromName = displayName(message.from);
  const toName = displayName(target);
  await env.shop_db.prepare(
    "INSERT INTO duel_invites (invite_id, chat_id, from_id, to_id, from_name, to_name, created_at, expires_at) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).bind(inviteId, String(message.chat.id), userId, targetId, fromName, toName, now, now + DUEL_TTL_SECONDS).run();

  await sendTelegram(env.BOT_TOKEN, "sendMessage", {
    chat_id: message.chat.id,
    text: "⚔️ <b>ВЫЗОВ НА ДУЭЛЬ</b>\n━━━━━━━━━━━━━━━━\n👤 " + escapeHtml(fromName) + " вызывает " + escapeHtml(toName) +
      " на бой!\n\n⏳ На принятие вызова: <b>5 минут</b>.\n📩 После принятия ходовые кнопки придут участникам в личные сообщения.",
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [[
        { text: "⚔️ Принять вызов", callback_data: "di:" + inviteId + ":accept" },
        { text: "✖️ Отклонить", callback_data: "di:" + inviteId + ":decline" },
      ]],
    },
  });
  return true;
}

export async function expireDuelSessions(env) {
  if (!env?.shop_db || !env?.BOT_TOKEN) return;
  await ensureDuelSchema(env.shop_db);
  const now = Math.floor(Date.now() / 1000);
  const expired = await env.shop_db.prepare(
    "SELECT * FROM duel_sessions WHERE status = 'active' AND expires_at <= ? ORDER BY expires_at LIMIT 100",
  ).bind(now).all();
  for (const session of expired.results || []) {
    try {
      await finishTimeout(env, session, parseState(session.state_json));
    } catch (error) {
      console.error("Duel timeout processing failed:", error?.message || "Unknown error");
    }
  }
  await env.shop_db.prepare(
    "UPDATE duel_invites SET status = 'expired' WHERE status = 'pending' AND expires_at <= ?",
  ).bind(now).run();
}

export async function handleDuelCallback(query, env) {
  const data = String(query?.data || "");
  if (!data.startsWith("di:") && !data.startsWith("gd:")) return false;

  await ensureDuelSchema(env.shop_db);
  if (data.startsWith("di:")) {
    await handleInviteCallback(query, env);
    return true;
  }
  await handleActionCallback(query, env);
  return true;
}

async function handleInviteCallback(query, env) {
  const [, inviteId, choice] = String(query.data).split(":");
  const invite = await env.shop_db.prepare(
    "SELECT * FROM duel_invites WHERE invite_id = ? AND status = 'pending'",
  ).bind(inviteId).first();

  if (!invite) {
    await answerCallback(env.BOT_TOKEN, query.id, "Приглашение уже недействительно.", true);
    return;
  }
  if (String(query.from.id) !== String(invite.to_id)) {
    await answerCallback(env.BOT_TOKEN, query.id, "Это не твое", true);
    return;
  }

  const now = Math.floor(Date.now() / 1000);
  if (Number(invite.expires_at) <= now) {
    await env.shop_db.prepare("UPDATE duel_invites SET status = 'expired' WHERE invite_id = ?").bind(inviteId).run();
    await editTelegram(env.BOT_TOKEN, invite.chat_id, query.message.message_id,
      "⌛ Время приглашения истекло.");
    await answerCallback(env.BOT_TOKEN, query.id, "Вызов истёк.", true);
    return;
  }

  if (choice !== "accept" && choice !== "decline") {
    await answerCallback(env.BOT_TOKEN, query.id, "Неизвестное действие.", true);
    return;
  }
  if (choice === "decline") {
    await env.shop_db.prepare("UPDATE duel_invites SET status = 'declined' WHERE invite_id = ?").bind(inviteId).run();
    await editTelegram(env.BOT_TOKEN, invite.chat_id, query.message.message_id,
      "Вызов отклонён.");
    await answerCallback(env.BOT_TOKEN, query.id, "Отказ отправлен.");
    return;
  }

  // Ignore this invitation itself: it is still pending until acceptance is claimed.
  // Other pending invitations and active sessions must continue to block the players.
  if (await findBusyPlayer(env.shop_db, invite.from_id, inviteId) ||
      await findBusyPlayer(env.shop_db, invite.to_id, inviteId)) {
    await answerCallback(env.BOT_TOKEN, query.id, "Один из игроков уже занят.", true);
    return;
  }

  const claimed = await env.shop_db.prepare(
    "UPDATE duel_invites SET status = 'accepting' WHERE invite_id = ? AND status = 'pending' AND expires_at > ?",
  ).bind(inviteId, now).run();
  if (Number(claimed.meta?.changes || 0) === 0) {
    await answerCallback(env.BOT_TOKEN, query.id, "Приглашение уже было обработано.", true);
    return;
  }

  const gameId = crypto.randomUUID();
  const initial = newState();
  const groupChatId = String(invite.chat_id);
  // Randomly choose which participant is p1; turns then alternate p1/p2.
  const firstIsInviter = Math.random() < 0.5;
  const p1Id = String(firstIsInviter ? invite.from_id : invite.to_id);
  const p2Id = String(firstIsInviter ? invite.to_id : invite.from_id);
  const p1Name = firstIsInviter ? invite.from_name : invite.to_name;
  const p2Name = firstIsInviter ? invite.to_name : invite.from_name;
  const board = await sendTelegram(env.BOT_TOKEN, "sendMessage", {
    chat_id: groupChatId,
    text: duelBoard(p1Name, p2Name, initial,
      "🎯 <b>Первым ходит: " + escapeHtml(p1Name) + "</b>. Затем ходят по очереди."),
    parse_mode: "HTML",
  });

  await env.shop_db.prepare(
    "INSERT INTO duel_sessions (game_id, chat_id, p1_id, p2_id, p1_name, p2_name, state_json, turn_user_id, " +
    "revision, status, is_private, group_message_id, expires_at, created_at) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'active', 0, ?, ?, ?)",
  ).bind(
    gameId, groupChatId, p1Id, p2Id,
    p1Name, p2Name, JSON.stringify(initial), p1Id,
    board.message_id, now + DUEL_TTL_SECONDS, now,
  ).run();

  await env.shop_db.prepare("UPDATE duel_invites SET status = 'accepted' WHERE invite_id = ?").bind(inviteId).run();

  try {
    await promptTurn(env, gameId, p1Id, initial, 1, p1Name, p2Name, false);
    await sendTelegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: String(invite.to_id),
      text: "Вызов принят. Когда наступит твой ход, здесь появятся кнопки управления.",
    });
  } catch {
    await env.shop_db.prepare("UPDATE duel_sessions SET status = 'cancelled' WHERE game_id = ?").bind(gameId).run();
    await editTelegram(env.BOT_TOKEN, groupChatId, board.message_id,
      "Дуэль не началась: оба игрока должны открыть личные сообщения с ботом и отправить /start.");
    await answerCallback(env.BOT_TOKEN, query.id, "Сначала оба игрока должны отправить /start боту в личные сообщения.", true);
    return;
  }

  await editTelegram(env.BOT_TOKEN, groupChatId, query.message.message_id,
    "Вызов принят. Управление будет приходить игрокам в личные сообщения.");
  await answerCallback(env.BOT_TOKEN, query.id, "Дуэль началась.");
}

async function startBotDuel(message, env) {
  const userId = String(message.from.id);
  const now = Math.floor(Date.now() / 1000);
  const gameId = crypto.randomUUID();
  const state = newState();
  const board = await sendTelegram(env.BOT_TOKEN, "sendMessage", {
    chat_id: userId,
    text: duelBoard(displayName(message.from), "🤖 Бот-мечник", state, "🔥 <b>Бой начался!</b> Твой ход. Выбери действие ниже."),
    parse_mode: "HTML",
    reply_markup: actionKeyboard(gameId, 1, state, "p1", userId),
  });

  await env.shop_db.prepare(
    "INSERT INTO duel_sessions (game_id, chat_id, p1_id, p2_id, p1_name, p2_name, state_json, turn_user_id, " +
    "revision, status, is_private, group_message_id, expires_at, created_at) " +
    "VALUES (?, ?, ?, 'bot', ?, 'Бот-мечник', ?, ?, 1, 'active', 1, ?, ?, ?)",
  ).bind(
    gameId, userId, userId, displayName(message.from), JSON.stringify(state), userId,
    board.message_id, now + DUEL_TTL_SECONDS, now,
  ).run();
}

async function handleActionCallback(query, env) {
  const [, gameId, revisionText, action] = String(query.data).split(":");
  const revision = Number(revisionText);
  const session = await env.shop_db.prepare(
    "SELECT * FROM duel_sessions WHERE game_id = ? AND status = 'active'",
  ).bind(gameId).first();

  if (!session) {
    await answerCallback(env.BOT_TOKEN, query.id, "Эта дуэль уже завершена.", true);
    return;
  }
  if (Number(session.revision) !== revision) {
    await answerCallback(env.BOT_TOKEN, query.id, "Этот ход уже устарел. Открой последнее сообщение о своём ходе.", true);
    return;
  }
  if (String(query.from.id) !== String(session.turn_user_id)) {
    await answerCallback(env.BOT_TOKEN, query.id, "Это не твое", true);
    return;
  }

  const now = Math.floor(Date.now() / 1000);
  let state = parseState(session.state_json);
  if (Number(session.expires_at) <= now) {
    await finishTimeout(env, session, state);
    await answerCallback(env.BOT_TOKEN, query.id, "Время хода истекло. Дуэль завершена.", true);
    return;
  }

  const player = String(query.from.id) === String(session.p1_id) ? "p1" : "p2";
  if (!["attack", "shield", "heal"].includes(action)) {
    await answerCallback(env.BOT_TOKEN, query.id, "Неизвестное действие.", true);
    return;
  }
  const first = applyAction(state, player, action);
  if (!first.ok) {
    await answerCallback(env.BOT_TOKEN, query.id, first.message, true);
    return;
  }

  let resultText = first.text;
  let nextPlayer = player === "p1" ? "p2" : "p1";
  let winner = findWinner(state);
  if (!winner && session.p2_id === "bot" && nextPlayer === "p2") {
    const botAction = chooseBotAction(state);
    const botResult = applyAction(state, "p2", botAction);
    resultText += "\n" + (botResult.text || "Бот пропускает ход.");
    nextPlayer = "p1";
    winner = findWinner(state);
  }

  const nextRevision = revision + 1;
  const nextTurnId = nextPlayer === "p1" ? String(session.p1_id) : String(session.p2_id);
  const nextTurnName = nextPlayer === "p1" ? session.p1_name : session.p2_name;
  if (!winner) resultText += "\n🎯 Следующий ход: <b>" + escapeHtml(nextTurnName) + "</b>.";
  const nextExpiry = now + DUEL_TTL_SECONDS;
  if (winner) {
    await finishGame(env, session, state, winner, resultText, revision);
    await answerCallback(env.BOT_TOKEN, query.id, "Дуэль завершена.");
    return;
  }

  const updated = await env.shop_db.prepare(
    "UPDATE duel_sessions SET state_json = ?, turn_user_id = ?, revision = ?, expires_at = ? " +
    "WHERE game_id = ? AND revision = ? AND status = 'active'",
  ).bind(JSON.stringify(state), nextTurnId, nextRevision, nextExpiry, gameId, revision).run();

  if (Number(updated.meta?.changes || 0) === 0) {
    await answerCallback(env.BOT_TOKEN, query.id, "Этот ход уже обработан.", true);
    return;
  }

  if (Number(session.is_private) === 1) {
    await editTelegram(env.BOT_TOKEN, session.chat_id, session.group_message_id,
      duelBoard(session.p1_name, session.p2_name, state, resultText),
      actionKeyboard(gameId, nextRevision, state, "p1", session.p1_id));
  } else {
    await editTelegram(env.BOT_TOKEN, session.chat_id, session.group_message_id,
      duelBoard(session.p1_name, session.p2_name, state, resultText));
    try {
      await editTelegram(env.BOT_TOKEN, query.message.chat.id, query.message.message_id,
        "Ход принят. Ожидай следующий ход.", null);
    } catch {}
    await promptTurn(env, gameId, nextTurnId, state, nextRevision,
      session.p1_name, session.p2_name, false);
  }

  await answerCallback(env.BOT_TOKEN, query.id, "Ход принят.");
}

async function promptTurn(env, gameId, userId, state, revision, p1Name, p2Name, isPrivate) {
  const session = await env.shop_db.prepare(
    "SELECT p1_id, p2_id, is_private, chat_id FROM duel_sessions WHERE game_id = ?",
  ).bind(gameId).first();
  if (!session) return;
  if (Number(session.is_private) === 1) return;

  const playerName = String(userId) === String(session.p1_id) ? p1Name : p2Name;
  const sent = await sendTelegram(env.BOT_TOKEN, "sendMessage", {
    chat_id: userId,
    text: duelBoard(p1Name, p2Name, state, "🎯 <b>ТВОЙ ХОД, " + escapeHtml(playerName) + "!</b>\nВыбери действие. На ход даётся 5 минут."),
    parse_mode: "HTML",
    reply_markup: actionKeyboard(gameId, revision, state, String(userId) === String(session.p1_id) ? "p1" : "p2", userId),
  });
  await env.shop_db.prepare(
    "UPDATE duel_sessions SET turn_prompt_message_id = ? WHERE game_id = ? AND revision = ?",
  ).bind(Number(sent.message_id), gameId, revision).run();
}

function newState() {
  return {
    p1_hp: DUEL_HP_MAX, p2_hp: DUEL_HP_MAX,
    p1_heals: DUEL_HEALS_PER_PLAYER, p2_heals: DUEL_HEALS_PER_PLAYER,
    p1_shield: false, p2_shield: false,
    p1_hit_bonus: 0, p2_hit_bonus: 0,
  };
}

function parseState(raw) {
  try {
    const value = JSON.parse(raw);
    if (value && Number.isFinite(value.p1_hp) && Number.isFinite(value.p2_hp)) return value;
  } catch {}
  return newState();
}

function applyAction(state, player, action) {
  const enemy = player === "p1" ? "p2" : "p1";
  if (action === "heal") {
    if (state[player + "_heals"] <= 0) return { ok: false, message: "Лечения закончились." };
    if (state[player + "_hp"] >= DUEL_HP_MAX) return { ok: false, message: "Здоровье уже полное." };
    const old = state[player + "_hp"];
    state[player + "_hp"] = Math.min(DUEL_HP_MAX, old + DUEL_HEAL_AMOUNT);
    state[player + "_heals"] -= 1;
    return { ok: true, text: "💚 " + (player === "p1" ? "Первый игрок" : "Второй игрок") +
      " восстановил " + (state[player + "_hp"] - old) + " HP. Осталось лечений: " + state[player + "_heals"] + "/3." };
  }
  if (action === "shield") {
    state[player + "_shield"] = true;
    state[player + "_hit_bonus"] = 0.06;
    return { ok: true, text: "🛡️ Игрок поставил щит: −25% входящего урона, +15% к шансу промаха соперника и +6% к своему следующему попаданию." };
  }

  const missChance = Math.max(0, 0.25 + (state[enemy + "_shield"] ? 0.15 : 0) - (state[player + "_hit_bonus"] || 0));
  state[player + "_hit_bonus"] = 0;
  state[player + "_shield"] = false;
  if (Math.random() < missChance) {
    return { ok: true, text: "💨 Атака не попала." };
  }

  const critical = Math.random() < 0.15;
  let damage = critical ? randomInt(15, 20) : randomInt(10, 16);
  if (state[enemy + "_shield"]) {
    damage = Math.max(1, Math.round(damage * 0.75));
    state[enemy + "_shield"] = false;
  }
  state[enemy + "_hp"] = Math.max(0, state[enemy + "_hp"] - damage);
  return { ok: true, text: (critical ? "💥 Критическое попадание: " : "⚔️ Попадание: ") + "−" + damage + " HP." };
}

function chooseBotAction(state) {
  if (state.p2_heals > 0 && state.p2_hp <= 55 && Math.random() < 0.65) return "heal";
  if (state.p1_hp > 0 && !state.p2_shield && Math.random() < 0.2) return "shield";
  return "attack";
}

function findWinner(state) {
  if (state.p1_hp <= 0) return "p2";
  if (state.p2_hp <= 0) return "p1";
  return null;
}

async function finishGame(env, session, state, winner, lastAction, oldRevision) {
  const winnerId = winner === "p1" ? String(session.p1_id) : String(session.p2_id);
  const loserId = winner === "p1" ? String(session.p2_id) : String(session.p1_id);
  const winnerName = winner === "p1" ? session.p1_name : session.p2_name;
  const finalText = duelBoard(session.p1_name, session.p2_name, state,
    lastAction + "\n\n🏆 Победитель: <b>" + escapeHtml(winnerName) + "</b>.");
  const result = await env.shop_db.prepare(
    "UPDATE duel_sessions SET state_json = ?, status = 'finished', revision = revision + 1 " +
    "WHERE game_id = ? AND revision = ? AND status = 'active'",
  ).bind(JSON.stringify(state), session.game_id, oldRevision).run();
  if (Number(result.meta?.changes || 0) === 0) return;

  if (winnerId !== "bot") await addDuelStat(env.shop_db, session.chat_id, winnerId, "wins");
  if (loserId !== "bot") await addDuelStat(env.shop_db, session.chat_id, loserId, "losses");

  if (Number(session.is_private) === 1) {
    await editTelegram(env.BOT_TOKEN, session.chat_id, session.group_message_id, finalText, null);
  } else {
    await editTelegram(env.BOT_TOKEN, session.chat_id, session.group_message_id, finalText, null);
    if (winnerId !== "bot") {
      try {
        await sendTelegram(env.BOT_TOKEN, "sendMessage", {
          chat_id: winnerId,
          text: "Победа в дуэли! Статистика обновлена.",
        });
      } catch {}
    }
  }
}

async function finishTimeout(env, session, state) {
  const loserId = String(session.turn_user_id);
  const winnerId = loserId === String(session.p1_id) ? String(session.p2_id) : String(session.p1_id);
  const winnerName = winnerId === String(session.p1_id) ? session.p1_name : session.p2_name;
  const loserName = loserId === String(session.p1_id) ? session.p1_name : session.p2_name;
  const result = await env.shop_db.prepare(
    "UPDATE duel_sessions SET status = 'timeout', revision = revision + 1 " +
    "WHERE game_id = ? AND revision = ? AND status = 'active'",
  ).bind(session.game_id, session.revision).run();
  if (Number(result.meta?.changes || 0) === 0) return;

  if (winnerId !== "bot") await addDuelStat(env.shop_db, session.chat_id, winnerId, "wins");
  if (loserId !== "bot") await addDuelStat(env.shop_db, session.chat_id, loserId, "losses");

  const text = duelBoard(session.p1_name, session.p2_name, state,
    "⌛ " + escapeHtml(loserName) + " не успел сделать ход. Победитель: <b>" + escapeHtml(winnerName) + "</b>.");
  await editTelegram(env.BOT_TOKEN, session.chat_id, session.group_message_id, text, null);
}

async function addDuelStat(db, chatId, userId, column) {
  if (column !== "wins" && column !== "losses") return;
  await db.prepare(
    "INSERT INTO duel_stats (chat_id, telegram_id, " + column + ") VALUES (?, ?, 1) " +
    "ON CONFLICT(chat_id, telegram_id) DO UPDATE SET " + column + " = " + column + " + 1",
  ).bind(String(chatId), String(userId)).run();
}

function duelNavigationKeyboard(userId) {
  return { inline_keyboard: [
    [{ text: "⬅️ Арена дуэлей", callback_data: "gm:" + userId + ":duels" }],
    [{ text: "📋 Главное меню", callback_data: "gm:" + userId + ":home" }],
  ] };
}

async function sendStats(env, chatId, userId, messageId=null) {
  const row = await env.shop_db.prepare(
    "SELECT wins, losses FROM duel_stats WHERE chat_id = ? AND telegram_id = ?",
  ).bind(String(chatId), String(userId)).first();
  const wins = Number(row?.wins || 0);
  const losses = Number(row?.losses || 0);
  const total = wins + losses;
  await sendOrEditTelegram(env.BOT_TOKEN,chatId,messageId,
    "📊 <b>ТВОЯ СТАТИСТИКА ДУЭЛЕЙ</b>\n━━━━━━━━━━━━━━━━\n👑 Победы: <b>" + wins + "</b>\n💀 Поражения: <b>" + losses + "</b>\n⚔️ Всего боёв: <b>" + total + "</b>",
    duelNavigationKeyboard(userId));
}

async function sendTop(env, chatId, messageId=null, userId="") {
  const result = await env.shop_db.prepare(
    "SELECT d.telegram_id, d.wins, d.losses, u.display_name " +
    "FROM duel_stats d LEFT JOIN users u ON u.telegram_id = d.telegram_id " +
    "WHERE d.chat_id = ? AND d.telegram_id != 'bot' ORDER BY d.wins DESC, d.losses ASC, u.display_name COLLATE NOCASE ASC LIMIT 30",
  ).bind(String(chatId)).all();
  const rows = result.results || [];
  const lines = rows.map((row, i) =>
    (i + 1) + ". <b>" + escapeHtml(row.display_name || "Игрок") + "</b> — 👑 " +
    Number(row.wins || 0) + " побед / 💀 " + Number(row.losses || 0) + " поражений"
  );
  await sendOrEditTelegram(env.BOT_TOKEN,chatId,messageId,
    "🏆 <b>АРЕНА GAMEbro · ТОП-30</b>\n━━━━━━━━━━━━━━━━\n\n" + (lines.length ? lines.join("\n") : "Пока нет завершённых дуэлей."),
    userId ? duelNavigationKeyboard(userId) : null);
}

export async function findBusyPlayer(db, userId, excludeInviteId = null) {
  const active = await db.prepare(
    "SELECT 1 AS found FROM duel_sessions WHERE status = 'active' AND (p1_id = ? OR p2_id = ?) LIMIT 1",
  ).bind(String(userId), String(userId)).first();
  if (active) return true;

  const exclusion = excludeInviteId ? " AND invite_id != ?" : "";
  const statement =
    "SELECT 1 AS found FROM duel_invites WHERE status = 'pending' AND expires_at > ? " +
    "AND (from_id = ? OR to_id = ?)" + exclusion + " LIMIT 1";
  const query = db.prepare(statement);
  const invite = excludeInviteId
    ? await query.bind(
        Math.floor(Date.now() / 1000),
        String(userId),
        String(userId),
        String(excludeInviteId),
      ).first()
    : await query.bind(
        Math.floor(Date.now() / 1000),
        String(userId),
        String(userId),
      ).first();
  return Boolean(invite);
}

async function ensureDuelUser(db, user) {
  const name = displayName(user);
  await db.prepare(
    "INSERT OR IGNORE INTO users (telegram_id, username, display_name) VALUES (?, ?, ?)",
  ).bind(String(user.id), user.username || null, name).run();
  await db.prepare(
    "UPDATE users SET username = ?, display_name = ? WHERE telegram_id = ?",
  ).bind(user.username || null, name, String(user.id)).run();
}

function displayName(user) {
  return [user?.first_name, user?.last_name].filter(Boolean).join(" ").slice(0, 100) || "Игрок";
}

function duelBoard(p1Name, p2Name, state, result) {
  const bar = (hp) => {
    const safeHp = Math.max(0, Math.min(100, Number(hp) || 0));
    const filled = Math.round(safeHp / 10);
    const unit = safeHp > 60 ? "🟩" : safeHp > 30 ? "🟨" : "🟥";
    return unit.repeat(filled) + "⬛".repeat(10 - filled);
  };
  const fighter = (icon,name,hp,heals,shield) =>
    icon + " <b>" + escapeHtml(name) + "</b>\n" + bar(hp) + "  <b>" + Math.max(0,Math.min(100,Number(hp)||0)) + "/100 HP</b>\n" +
    "💚 Лечения: <b>" + heals + "/3</b>  " + (shield ? "🛡️ Щит активен" : "▫️ Без щита");
  return "⚔️ <b>АРЕНА GAMEbro</b>\n━━━━━━━━━━━━━━━━\n" +
    fighter("🔴",p1Name,state.p1_hp,state.p1_heals,state.p1_shield) + "\n\n" +
    fighter("🔵",p2Name,state.p2_hp,state.p2_heals,state.p2_shield) +
    (result ? "\n\n━━━━━━━━━━━━━━━━\n" + result : "");
}

function actionKeyboard(gameId, revision, state, player = "p1", userId = "") {
  const heals = Number(state?.[player + "_heals"] || 0);
  const keyboard = [
    [
      { text: "⚔️ АТАКА", callback_data: "gd:" + gameId + ":" + revision + ":attack" },
      { text: "🛡️ ЩИТ", callback_data: "gd:" + gameId + ":" + revision + ":shield" },
    ],
    [{ text: heals > 0 ? "💚 ЛЕЧЕНИЕ +35 · " + heals : "💚 ЛЕЧЕНИЕ (0)", callback_data: "gd:" + gameId + ":" + revision + ":heal" }],
  ];
  if (userId) keyboard.push([{ text: "📋 ГЛАВНОЕ МЕНЮ", callback_data: "gm:" + userId + ":home_from_duel" }]);
  return { inline_keyboard: keyboard };
}

async function editTelegram(token, chatId, messageId, text, replyMarkup) {
  const payload = { chat_id: chatId, message_id: Number(messageId), text, parse_mode: "HTML" };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  else payload.reply_markup = { inline_keyboard: [] };
  return await sendTelegram(token, "editMessageText", payload);
}

async function sendOrEditTelegram(token,chatId,messageId,text,replyMarkup=null) {
  const method=messageId?"editMessageText":"sendMessage";
  const payload={chat_id:chatId,text,parse_mode:"HTML"};
  if(messageId) payload.message_id=Number(messageId);
  if(replyMarkup) payload.reply_markup=replyMarkup;
  try { return await sendTelegram(token,method,payload); }
  catch(error) {
    if(String(error?.message||"").toLowerCase().includes("message is not modified")) return null;
    throw error;
  }
}

async function sendTelegram(token, method, payload) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  let result;
  try { result = await response.json(); }
  catch { throw new Error("Telegram returned an unreadable response."); }
  if (!response.ok || result?.ok !== true) {
    throw new Error("Telegram " + method + " failed: " + (result?.description || response.status));
  }
  return result.result;
}

async function answerCallback(token, callbackId, text = "", alert = false) {
  await sendTelegram(token, "answerCallbackQuery", {
    callback_query_id: callbackId, text: String(text).slice(0, 190), show_alert: Boolean(alert),
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
