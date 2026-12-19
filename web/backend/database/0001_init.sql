-- CasCade Official Cloudflare D1 Schema (SQLite)

CREATE TABLE IF NOT EXISTS releases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version TEXT NOT NULL UNIQUE,
  version_code INTEGER NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Android',
  architecture TEXT NOT NULL DEFAULT 'arm64-v8a',
  package_name TEXT NOT NULL DEFAULT 'com.isaisambavam.app',
  apk_filename TEXT NOT NULL,
  apk_url TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  sha256_checksum TEXT NOT NULL,
  release_notes TEXT NOT NULL,
  release_date TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  is_latest INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS download_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('click', 'success')),
  user_agent TEXT,
  country TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_download_events_version ON download_events(version, event_type);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'hidden')),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  report_count INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  moderated_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_reviews_status_created ON reviews(status, created_at DESC);

CREATE TABLE IF NOT EXISTS bug_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  app_version TEXT NOT NULL,
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'closed')),
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS feature_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'planned', 'in_development', 'released', 'declined')),
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0
);

-- Seed verified CasCade release metadata (real download events start at 0)
INSERT OR IGNORE INTO releases (
  version,
  version_code,
  platform,
  architecture,
  package_name,
  apk_filename,
  apk_url,
  file_size_bytes,
  sha256_checksum,
  release_notes,
  release_date,
  is_published,
  is_latest
) VALUES
(
  '1.5.0',
  54,
  'Android',
  'arm64-v8a',
  'com.isaisambavam.app',
  'CasCade-v1.5.0-ARM64.apk',
  'https://github.com/niranjanmardi/CasCADE/releases/download/v1.5.0/CasCade-v1.5.0-ARM64.apk',
  45959471,
  'AC5DEF637E6C3A64EB1AB2449DFB0D2A07839F810A6BE7EAE03CC345CF68EF48',
  'Personalized animated startup sequence; Dynamic Bento Home feed; Dedicated Artists & Videos tabs; 5-tab navigation (Home, Explore, Artists, Videos, Library) with top-bar Search.',
  '2026-12-19',
  1,
  1
),
(
  '1.4.0',
  52,
  'Android',
  'arm64-v8a',
  'com.isaisambavam.app',
  'CasCade-v1.4.0-ARM64.apk',
  'https://github.com/niranjanmardi/CasCADE/releases/download/v1.4.0/CasCade-v1.4.0-ARM64.apk',
  45925927,
  'HISTORICAL_RELEASE_VERIFY_ASSET',
  'Elastic CasCade pull-to-refresh gesture, home recommendation persistence fixes, and Wrapped Listening Age stability improvements.',
  '2026-12-18',
  1,
  0
),
(
  '1.3.3',
  48,
  'Android',
  'arm64-v8a',
  'com.isaisambavam.app',
  'CasCade-v1.3.3-ARM64.apk',
  'https://github.com/niranjanmardi/CasCADE/releases/download/v1.3.3/CasCade-v1.3.3-ARM64.apk',
  45925903,
  'HISTORICAL_RELEASE_VERIFY_ASSET',
  'First-time animated onboarding flow with Name, Age, and Favourite Artist selection driving Home feed personalization.',
  '2026-12-18',
  1,
  0
);
