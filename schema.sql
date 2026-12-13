CREATE TABLE IF NOT EXISTS users (
  telegram_id TEXT PRIMARY KEY,
  username TEXT,
  display_name TEXT NOT NULL DEFAULT 'Игрок',
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  gold REAL NOT NULL DEFAULT 0 CHECK (gold >= 0),
  gold_bits INTEGER NOT NULL DEFAULT 0 CHECK (gold_bits >= 0),
  equipped_item TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  work_count INTEGER NOT NULL DEFAULT 0 CHECK (work_count >= 0),
  transfer_count INTEGER NOT NULL DEFAULT 0 CHECK (transfer_count >= 0),
  login_streak INTEGER NOT NULL DEFAULT 0 CHECK (login_streak >= 0),
  last_seen_day TEXT,
  last_work_at INTEGER,
  vip_permanent INTEGER NOT NULL DEFAULT 0,
  vip_until INTEGER NOT NULL DEFAULT 0,
  blue_check INTEGER NOT NULL DEFAULT 0,
  backpack_until INTEGER NOT NULL DEFAULT 0,
  rubber_band_until INTEGER NOT NULL DEFAULT 0,
  chef_buff_until INTEGER NOT NULL DEFAULT 0,
  work_bonus_until INTEGER NOT NULL DEFAULT 0,
  work_bonus_amount INTEGER NOT NULL DEFAULT 0,
  work_flat_until INTEGER NOT NULL DEFAULT 0,
  work_flat_amount INTEGER NOT NULL DEFAULT 0,
  work_multiplier_until INTEGER NOT NULL DEFAULT 0,
  work_multiplier REAL NOT NULL DEFAULT 1,
  beer_bonus_until INTEGER NOT NULL DEFAULT 0,
  kfc_bonus_until INTEGER NOT NULL DEFAULT 0,
  shop_discount_until INTEGER NOT NULL DEFAULT 0,
  shop_discount_pct INTEGER NOT NULL DEFAULT 0,
  pass_bag_until INTEGER NOT NULL DEFAULT 0,
  pass_bag_start_slot INTEGER NOT NULL DEFAULT 0,
  pass_bag_end_slot INTEGER NOT NULL DEFAULT 0,
  pass_next_work_bonus INTEGER NOT NULL DEFAULT 0,
  pass_next_work_multiplier REAL NOT NULL DEFAULT 1,
  pass_luck_until INTEGER NOT NULL DEFAULT 0,
  pass_luck_percent INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_achievements (
  telegram_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL,
  awarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (telegram_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_users_balance ON users(balance DESC);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON user_achievements(telegram_id);


CREATE TABLE IF NOT EXISTS inventory (
  telegram_id TEXT NOT NULL,
  slot INTEGER NOT NULL,
  item_id TEXT NOT NULL,
  uses_left INTEGER,
  expires_at INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (telegram_id, slot)
);

CREATE TABLE IF NOT EXISTS user_perks (
  telegram_id TEXT NOT NULL,
  perk_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (telegram_id, perk_id)
);

CREATE INDEX IF NOT EXISTS idx_inventory_user ON inventory(telegram_id, slot);
CREATE INDEX IF NOT EXISTS idx_user_perks_user ON user_perks(telegram_id);

CREATE TABLE IF NOT EXISTS duel_invites (
  invite_id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  from_id TEXT NOT NULL,
  to_id TEXT NOT NULL,
  from_name TEXT NOT NULL,
  to_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS duel_sessions (
  game_id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  p1_id TEXT NOT NULL,
  p2_id TEXT NOT NULL,
  p1_name TEXT NOT NULL,
  p2_name TEXT NOT NULL,
  state_json TEXT NOT NULL,
  turn_user_id TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  is_private INTEGER NOT NULL DEFAULT 0,
  group_message_id INTEGER,
  turn_prompt_message_id INTEGER,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS duel_stats (
  chat_id TEXT NOT NULL,
  telegram_id TEXT NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (chat_id, telegram_id)
);

CREATE INDEX IF NOT EXISTS idx_duel_sessions_p1 ON duel_sessions(p1_id, status);
CREATE INDEX IF NOT EXISTS idx_duel_sessions_p2 ON duel_sessions(p2_id, status);
CREATE INDEX IF NOT EXISTS idx_duel_invites_pending ON duel_invites(to_id, status, expires_at);
CREATE INDEX IF NOT EXISTS idx_duel_stats_chat ON duel_stats(chat_id, wins DESC, losses ASC);


CREATE TABLE IF NOT EXISTS chat_ai_settings (
  chat_id TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0,
  model_id TEXT NOT NULL DEFAULT 'auto',
  agree_mode TEXT NOT NULL DEFAULT 'default',
  updated_at INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS chat_ai_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_ai_messages_chat ON chat_ai_messages(chat_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_chat_ai_messages_user ON chat_ai_messages(user_id, id DESC);


CREATE TABLE IF NOT EXISTS minesweeper_games (
  telegram_id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  message_id INTEGER,
  board_txt TEXT NOT NULL,
  opened_json TEXT NOT NULL DEFAULT '[]',
  revision INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_activity_at INTEGER NOT NULL DEFAULT 0
);


CREATE TABLE IF NOT EXISTS battle_pass_progress (
  telegram_id TEXT PRIMARY KEY,
  snowflakes INTEGER NOT NULL DEFAULT 0,
  tasks_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS battle_pass_claims (
  telegram_id TEXT NOT NULL,
  slot INTEGER NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY (telegram_id, slot)
);

CREATE TABLE IF NOT EXISTS battle_pass_gifts (
  gift_id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT NOT NULL,
  items_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_battle_pass_gifts_user ON battle_pass_gifts(telegram_id, gift_id);
