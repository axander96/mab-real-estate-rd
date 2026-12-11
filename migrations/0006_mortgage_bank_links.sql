CREATE TABLE mortgage_bank_links (
  id TEXT PRIMARY KEY NOT NULL CHECK (id = 'global'),
  links_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
