-- CasCade Official Render PostgreSQL Schema

CREATE TABLE IF NOT EXISTS releases (
  id SERIAL PRIMARY KEY,
  version TEXT NOT NULL UNIQUE,
  version_code INTEGER NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Android',
  architecture TEXT NOT NULL DEFAULT 'arm64-v8a',
  package_name TEXT NOT NULL DEFAULT 'com.isaisambavam.app',
  apk_filename TEXT NOT NULL,
  apk_url TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  sha256_checksum TEXT NOT NULL,
  release_notes TEXT NOT NULL,
  release_date TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  is_latest INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS download_events (
  id SERIAL PRIMARY KEY,
  version TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('click', 'success')),
  user_agent TEXT,
  country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_download_events_version ON download_events(version, event_type);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  display_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'hidden')),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  report_count INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  moderated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_reviews_status_created ON reviews(status, created_at DESC);

CREATE TABLE IF NOT EXISTS bug_reports (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  app_version TEXT NOT NULL,
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'closed')),
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feature_requests (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'planned', 'in_development', 'released', 'declined')),
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_start BIGINT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'replied', 'archived')),
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

UPDATE releases SET is_latest = 0 WHERE version = '1.5.0';

INSERT INTO releases (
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
  '1.6.0',
  54,
  'Android',
  'arm64-v8a',
  'com.isaisambavam.app',
  'app-prod-arm64-v8a-release.apk',
  'https://github.com/niranjanmardi/CasCADE/releases/download/v1.6.0/app-prod-arm64-v8a-release.apk',
  45723110,
  '8CCE65943A335405FB7D28A85151E8394E7801459F2133CC2554748AAF47477C',
  'Major release featuring a refined Liquid Glass interface, improved music playback and recovery reliability, smoother navigation and responsiveness, and overall stability fixes.',
  '2026-12-29',
  1,
  1
),
(
  '1.5.0',
  54,
  'Android',
  'arm64-v8a',
  'com.isaisambavam.app',
  'CasCade-v1.5.0-ARM64.apk',
  'https://github.com/niranjanmardi/CasCADE/releases/download/v1.5.0/CasCade-v1.5.0-ARM64.apk',
  45959471,
  '6E3DC9F6B709F4CEB8214AD329EE12624B9FAE50173419A777EEAEBD8FEFD6E2',
  'Signature Light theme & Liquid Glass defaults; Personalized animated startup sequence; Dynamic Bento Home feed; Dedicated Artists & Videos tabs; Hardened playback initialization; 5-tab navigation (Home, Explore, Artists, Videos, Library).',
  '2026-12-19',
  1,
  0
)
ON CONFLICT (version) DO NOTHING;
