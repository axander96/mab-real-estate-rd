CREATE TABLE team_members (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'advisor')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  slug TEXT NOT NULL UNIQUE,
  specialty TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  languages_json TEXT NOT NULL DEFAULT '[]',
  experience TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT INTO team_members (
  id, email, name, role, active, slug, created_at, updated_at
) VALUES (
  'mab-primary-admin',
  'america@mabrealestaterd.com',
  'America Burgos',
  'admin',
  1,
  'america-burgos',
  datetime('now'),
  datetime('now')
);

ALTER TABLE properties ADD COLUMN owner_email TEXT;
CREATE INDEX properties_owner_email ON properties (owner_email);

CREATE TABLE site_content (
  id TEXT PRIMARY KEY NOT NULL CHECK (id = 'global'),
  content_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
