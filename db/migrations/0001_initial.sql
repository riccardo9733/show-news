-- Initial D1 schema for show-news

CREATE TABLE IF NOT EXISTS platforms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('streaming', 'cinema')),
  color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS titles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('movie', 'series')),
  synopsis TEXT NOT NULL DEFAULT '',
  poster_url TEXT,
  genres TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS releases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_id INTEGER NOT NULL,
  platform_id INTEGER NOT NULL,
  release_date TEXT NOT NULL,
  season_number INTEGER,
  episode_info TEXT,
  region TEXT NOT NULL DEFAULT 'IT',
  notes TEXT,
  FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE,
  FOREIGN KEY (platform_id) REFERENCES platforms(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_releases_release_date ON releases(release_date);
CREATE INDEX IF NOT EXISTS idx_releases_platform_id ON releases(platform_id);
CREATE INDEX IF NOT EXISTS idx_releases_title_id ON releases(title_id);
CREATE INDEX IF NOT EXISTS idx_titles_media_type ON titles(media_type);
