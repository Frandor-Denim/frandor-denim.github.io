CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  environment TEXT NOT NULL CHECK (environment IN ('test','live')),
  title TEXT NOT NULL,
  caption TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  platforms_json TEXT NOT NULL,
  repeat_approved INTEGER NOT NULL DEFAULT 0,
  product_id TEXT,
  media_key TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  last_published_at TEXT,
  last_error TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS posts_due ON posts(environment, status, scheduled_at);
CREATE INDEX IF NOT EXISTS posts_repeat ON posts(environment, repeat_approved, last_published_at);
CREATE TABLE IF NOT EXISTS stock_snapshot (
  environment TEXT PRIMARY KEY CHECK (environment IN ('test','live')),
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL,
  environment TEXT NOT NULL,
  platform TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  attempted_at TEXT NOT NULL
);
