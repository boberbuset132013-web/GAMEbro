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

ALTER TABLE users ADD COLUMN vip_permanent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN vip_until INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN blue_check INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN backpack_until INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN rubber_band_until INTEGER NOT NULL DEFAULT 0;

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
