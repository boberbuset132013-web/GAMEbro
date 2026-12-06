CREATE TABLE IF NOT EXISTS users (
  telegram_id TEXT PRIMARY KEY,
  username TEXT,
  display_name TEXT NOT NULL DEFAULT 'Игрок',
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  gold REAL NOT NULL DEFAULT 0 CHECK (gold >= 0),
  blood_crystals INTEGER NOT NULL DEFAULT 0 CHECK (blood_crystals >= 0),
  equipped_item TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  fishing_location TEXT NOT NULL DEFAULT '',
  fishing_rod TEXT NOT NULL DEFAULT '',
  fishing_bait INTEGER NOT NULL DEFAULT 0,
  fishing_bait_max INTEGER NOT NULL DEFAULT 0,
  fishing_level INTEGER NOT NULL DEFAULT 1,
  fish_count INTEGER NOT NULL DEFAULT 0,
  fish_species INTEGER NOT NULL DEFAULT 0,
  achievements_count INTEGER NOT NULL DEFAULT 0,
  achievements_total INTEGER NOT NULL DEFAULT 157,
  work_count INTEGER NOT NULL DEFAULT 0 CHECK (work_count >= 0),
  last_work_at INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_balance ON users(balance DESC);
