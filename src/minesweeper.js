const BOARD_SIZE = 9;
const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
const MINE_COUNT = 10;
const GAME_TTL_SECONDS = 5 * 60;
const WIN_REWARD = 1000;

export function createMinesweeperBoard(random = Math.random, mineCount = MINE_COUNT) {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= CELL_COUNT) {
    throw new RangeError("Mine count must be from 1 to 80.");
  }
  const cells = Array(CELL_COUNT).fill(0);
  const positions = Array.from({ length: CELL_COUNT }, (_, index) => index);
  for (let index = positions.length - 1; index > 0; index -= 1) {
    const pick = Math.min(index, Math.max(0, Math.floor(random() * (index + 1))));
    [positions[index], positions[pick]] = [positions[pick], positions[index]];
  }
  for (const position of positions.slice(0, mineCount)) cells[position] = 1;
  return cells;
}

export function serializeMinesweeperBoard(board) {
  if (!Array.isArray(board) || board.length !== CELL_COUNT ||
      board.some((cell) => cell !== 0 && cell !== 1)) {
    throw new TypeError("A minesweeper board must contain exactly 81 binary cells.");
  }
  return board.map((mine, index) => index + " " + mine).join("\n");
}

export function parseMinesweeperBoard(text) {
  const lines = String(text || "").trim().split(/\r?\n/);
  if (lines.length !== CELL_COUNT) throw new TypeError("Minesweeper text must contain 81 lines.");
  const board = Array(CELL_COUNT);
  for (const line of lines) {
    const match = line.trim().match(/^(\d{1,2})\s+([01])$/);
    if (!match) throw new TypeError("Invalid minesweeper TXT row.");
    const index = Number(match[1]);
    if (index < 0 || index >= CELL_COUNT || board[index] !== undefined) {
      throw new TypeError("Invalid or duplicate cell index.");
    }
    board[index] = Number(match[2]);
  }
  if (board.some((cell) => cell !== 0 && cell !== 1)) throw new TypeError("Minesweeper TXT is incomplete.");
  return board;
}

export function countAdjacentMines(board, index) {
  if (!Array.isArray(board) || board.length !== CELL_COUNT || !Number.isInteger(index) || index < 0 || index >= CELL_COUNT) {
    throw new RangeError("Invalid minesweeper cell.");
  }
  const row = Math.floor(index / BOARD_SIZE), col = index % BOARD_SIZE;
  let count = 0;
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr, c = col + dc;
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r * BOARD_SIZE + c] === 1) count += 1;
    }
  }
  return count;
}

export function revealMinesweeperCells(board, opened, selectedIndex) {
  if (!Array.isArray(board) || board.length !== CELL_COUNT || !Number.isInteger(selectedIndex) ||
      selectedIndex < 0 || selectedIndex >= CELL_COUNT) throw new RangeError("Invalid minesweeper move.");
  if (board[selectedIndex] === 1) return { hitMine: true, opened: [...new Set(opened || [])] };
  const revealed = new Set((Array.isArray(opened) ? opened : []).map(Number));
  const queue = [selectedIndex];
  while (queue.length) {
    const index = queue.shift();
    if (revealed.has(index) || board[index] === 1) continue;
    revealed.add(index);
    if (countAdjacentMines(board, index) !== 0) continue;
    const row = Math.floor(index / BOARD_SIZE), col = index % BOARD_SIZE;
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        const r = row + dr, c = col + dc;
        if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) continue;
        const next = r * BOARD_SIZE + c;
        if (!revealed.has(next) && board[next] !== 1) {
          if (countAdjacentMines(board, next) === 0) queue.push(next);
          else revealed.add(next);
        }
      }
    }
  }
  return { hitMine: false, opened: [...revealed].sort((a, b) => a - b) };
}

function secureRandom() {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0] / 0x100000000;
}

async function ensureMinesweeperSchema(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS minesweeper_games (" +
    "telegram_id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, message_id INTEGER, " +
    "board_txt TEXT NOT NULL, opened_json TEXT NOT NULL DEFAULT '[]', " +
    "revision INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, last_activity_at INTEGER NOT NULL DEFAULT 0)"
  ).run();
  const info = await db.prepare("PRAGMA table_info(minesweeper_games)").all();
  const columns = new Set((info.results || []).map((column) => column.name));
  if (!columns.has("last_activity_at")) {
    await db.prepare("ALTER TABLE minesweeper_games ADD COLUMN last_activity_at INTEGER NOT NULL DEFAULT 0").run();
    await db.prepare("UPDATE minesweeper_games SET last_activity_at=created_at WHERE last_activity_at=0").run();
  }
}

function parseOpened(value) {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? [...new Set(parsed.map(Number).filter((v) => Number.isInteger(v) && v >= 0 && v < CELL_COUNT))] : [];
  } catch {
    return [];
  }
}

function cellText(board, opened, index, revealAll = false) {
  if (revealAll && board[index] === 1) return "💣";
  if (!opened.has(index)) return "⬜";
  if (board[index] === 1) return "💣";
  const adjacent = countAdjacentMines(board, index);
  return adjacent === 0 ? "·" : String(adjacent);
}

function buildKeyboard(board, opened, userId) {
  const rows = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const buttons = [];
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const index = row * BOARD_SIZE + col;
      buttons.push({
        text: cellText(board, opened, index),
        callback_data: "ms:" + String(userId) + ":" + index,
      });
    }
    rows.push(buttons);
  }
  return { inline_keyboard: rows };
}

function boardText(board, opened, revealAll = false) {
  const rows = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const cells = [];
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const index = row * BOARD_SIZE + col;
      cells.push(cellText(board, opened, index, revealAll));
    }
    rows.push(cells.join(" "));
  }
  return rows.join("\n");
}

async function telegram(token, method, payload) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error("Telegram returned unreadable JSON."); }
  if (!response.ok || result?.ok !== true) throw new Error(result?.description || ("Telegram " + method + " failed."));
  return result.result;
}

async function answer(query, env, text = "", alert = false) {
  try {
    await telegram(env.BOT_TOKEN, "answerCallbackQuery", {
      callback_query_id: query.id,
      text: String(text).slice(0, 180),
      show_alert: Boolean(alert),
    });
  } catch (error) {
    console.error("Minesweeper callback answer failed:", error?.message || "Unknown error");
  }
}

async function editGame(env, game, text, keyboard = null) {
  if (!game.message_id) return;
  const payload = {
    chat_id: game.chat_id,
    message_id: Number(game.message_id),
    text,
    disable_web_page_preview: true,
  };
  if (keyboard) payload.reply_markup = keyboard;
  else payload.reply_markup = { inline_keyboard: [] };
  try {
    await telegram(env.BOT_TOKEN, "editMessageText", payload);
  } catch (error) {
    if (!String(error?.message || "").toLowerCase().includes("message is not modified")) throw error;
  }
}

function gameCaption(openedCount) {
  return "💣 <b>САПЁР 9×9</b>\n\n" +
    "Открой все безопасные клетки. Мин — 10.\n" +
    "Победа: +1 000🌀. Игра бесплатная.\n" +
    "⏳ Лимит бездействия: 5 минут.\n" +
    "Открыто безопасных клеток: " + openedCount + "/71";
}

export function isMinesweeperMessage(text) {
  const value = String(text || "").trim().toLowerCase().replace(/[.!?]+$/g, "");
  return ["сапёр", "сапер", "mines", "minesweeper", "/mines"].includes(value);
}

export async function handleMinesweeperMessage(message, env) {
  if (!isMinesweeperMessage(message?.text)) return false;
  const db = env.shop_db;
  await ensureMinesweeperSchema(db);
  const userId = String(message.from.id);
  const chatId = String(message.chat.id);
  const now = Math.floor(Date.now() / 1000);
  let existing = await db.prepare("SELECT * FROM minesweeper_games WHERE telegram_id=?").bind(userId).first();

  if (existing && now - Number(existing.last_activity_at || existing.created_at || 0) >= GAME_TTL_SECONDS) {
    await db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=? AND revision=?")
      .bind(userId, Number(existing.revision || 0)).run();
    if (existing.message_id) {
      await editGame(env, existing, "⌛ <b>Игра завершена.</b> Время вышло. Очки не начислены.");
    }
    existing = null;
  }

  if (existing) {
    await telegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: chatId,
      text: "У тебя уже есть активный Сапёр. Продолжай игру в предыдущем сообщении. Новую начать нельзя, пока эта не завершится.",
    });
    return true;
  }

  const board = createMinesweeperBoard(secureRandom, MINE_COUNT);
  const boardTxt = serializeMinesweeperBoard(board);
  const inserted = await db.prepare(
    "INSERT OR IGNORE INTO minesweeper_games (telegram_id,chat_id,board_txt,opened_json,revision,created_at,last_activity_at) VALUES (?,?,?,'[]',0,?,?)"
  ).bind(userId, chatId, boardTxt, now, now).run();
  if (Number(inserted.meta?.changes || 0) !== 1) {
    await telegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: chatId,
      text: "У тебя уже есть активная игра. Сначала заверши её.",
    });
    return true;
  }

  let sent;
  try {
    sent = await telegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: chatId,
      text: gameCaption(0),
      parse_mode: "HTML",
      reply_markup: buildKeyboard(board, new Set(), userId),
      disable_web_page_preview: true,
    });
  } catch (error) {
    await db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=? AND created_at=?").bind(userId, now).run();
    throw error;
  }
  await db.prepare("UPDATE minesweeper_games SET message_id=? WHERE telegram_id=? AND created_at=?")
    .bind(Number(sent.message_id), userId, now).run();
  return true;
}

export async function handleMinesweeperCallback(query, env) {
  const data = String(query?.data || "");
  if (!data.startsWith("ms:")) return false;
  const match = data.match(/^ms:(\d{1,20}):(\d{1,2})$/);
  if (!match) {
    await answer(query, env, "Некорректная кнопка.", true);
    return true;
  }

  const [, ownerId, rawIndex] = match;
  const userId = String(query.from?.id || "");
  if (userId !== ownerId) {
    await answer(query, env, "Это поле другого игрока.", true);
    return true;
  }
  const index = Number(rawIndex);
  if (index < 0 || index >= CELL_COUNT) {
    await answer(query, env, "Такой клетки нет.", true);
    return true;
  }

  await ensureMinesweeperSchema(env.shop_db);
  const game = await env.shop_db.prepare("SELECT * FROM minesweeper_games WHERE telegram_id=?").bind(userId).first();
  if (!game) {
    await answer(query, env, "Игра уже завершена. Начни новую командой «сапёр».");
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  if (now - Number(game.last_activity_at || game.created_at || 0) >= GAME_TTL_SECONDS) {
    const removed = await env.shop_db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=? AND revision=?")
      .bind(userId, Number(game.revision || 0)).run();
    if (Number(removed.meta?.changes || 0) === 1) {
      await editGame(env, game, "⌛ <b>Игра завершена.</b> Пять минут бездействия истекли. Очки не начислены.");
    }
    await answer(query, env, "Время игры истекло.");
    return true;
  }

  if (String(game.chat_id) !== String(query.message?.chat?.id) ||
      Number(game.message_id) !== Number(query.message?.message_id)) {
    await answer(query, env, "Продолжай игру в исходном сообщении.", true);
    return true;
  }

  let board, opened;
  try {
    board = parseMinesweeperBoard(game.board_txt);
    opened = parseOpened(game.opened_json);
  } catch {
    await env.shop_db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=?").bind(userId).run();
    await answer(query, env, "Повреждённое поле удалено. Начни новую игру.", true);
    return true;
  }

  const openedSet = new Set(opened);
  if (openedSet.has(index)) {
    await answer(query, env, "Эта клетка уже открыта.");
    return true;
  }

  if (board[index] === 1) {
    const removed = await env.shop_db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=? AND revision=?")
      .bind(userId, Number(game.revision || 0)).run();
    if (Number(removed.meta?.changes || 0) !== 1) {
      await answer(query, env, "Поле уже обновилось. Нажми ещё раз.", true);
      return true;
    }
    const resultBoard = boardText(board, openedSet, true);
    await editGame(env, game, "💥 <b>Ты нашёл мину. Игра завершена.</b>\nОчки не начислены.\n\n" + resultBoard);
    await answer(query, env, "Мина! Игра завершена.", true);
    return true;
  }

  const revealed = revealMinesweeperCells(board, opened, index);
  const won = revealed.opened.length === CELL_COUNT - MINE_COUNT;
  if (won) {
    const statements = [
      env.shop_db.prepare("UPDATE minesweeper_games SET opened_json=?,revision=revision+1 WHERE telegram_id=? AND revision=?")
        .bind(JSON.stringify(revealed.opened), userId, Number(game.revision || 0)),
      env.shop_db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=? AND changes()>0")
        .bind(WIN_REWARD, userId),
      env.shop_db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=? AND revision=? AND changes()>0")
        .bind(userId, Number(game.revision || 0) + 1),
    ];
    const results = await env.shop_db.batch(statements);
    if (Number(results[0]?.meta?.changes || 0) !== 1 ||
        Number(results[1]?.meta?.changes || 0) !== 1 ||
        Number(results[2]?.meta?.changes || 0) !== 1) {
      await answer(query, env, "Поле изменилось одновременно. Награда не начислялась.", true);
      return true;
    }
    const finalOpened = new Set(revealed.opened);
    await editGame(env, game, "🏆 <b>ПОБЕДА!</b> Все безопасные клетки открыты.\n💰 Начислено: <b>+1 000🌀</b>\n\n" +
      boardText(board, finalOpened, true));
    await answer(query, env, "+1 000🌀 за победу!");
    return true;
  }

  const updated = await env.shop_db.prepare(
    "UPDATE minesweeper_games SET opened_json=?,revision=revision+1,last_activity_at=? WHERE telegram_id=? AND revision=?"
  ).bind(JSON.stringify(revealed.opened), now, userId, Number(game.revision || 0)).run();
  if (Number(updated.meta?.changes || 0) !== 1) {
    await answer(query, env, "Поле уже обновилось. Нажми ещё раз.", true);
    return true;
  }
  const openedNext = new Set(revealed.opened);
  await editGame(env, game, gameCaption(revealed.opened.length), buildKeyboard(board, openedNext, userId));
  await answer(query, env, "Клетка открыта.");
  return true;
}

export async function expireMinesweeperGames(env) {
  if (!env?.shop_db || !env?.BOT_TOKEN) return 0;
  await ensureMinesweeperSchema(env.shop_db);
  const now = Math.floor(Date.now() / 1000);
  const expired = await env.shop_db.prepare("SELECT * FROM minesweeper_games WHERE last_activity_at<=?")
    .bind(now - GAME_TTL_SECONDS).all();
  let count = 0;
  for (const game of expired.results || []) {
    const deleted = await env.shop_db.prepare("DELETE FROM minesweeper_games WHERE telegram_id=? AND revision=? AND last_activity_at<=?")
      .bind(String(game.telegram_id), Number(game.revision || 0), now - GAME_TTL_SECONDS).run();
    if (Number(deleted.meta?.changes || 0) !== 1) continue;
    await editGame(env, game, "⌛ <b>Игра завершена.</b> Пять минут бездействия истекли. Очки не начислены.");
    count += 1;
  }
  return count;
}

export const MINESWEEPER_SIZE = BOARD_SIZE;
export const MINESWEEPER_MINE_COUNT = MINE_COUNT;
export const MINESWEEPER_TTL_SECONDS = GAME_TTL_SECONDS;
export const MINESWEEPER_WIN_REWARD = WIN_REWARD;
