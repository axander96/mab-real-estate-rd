CREATE TABLE leads (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('contact', 'property')),
  reason TEXT NOT NULL DEFAULT '',
  property_id TEXT,
  property_title TEXT,
  property_reference TEXT,
  consent_at TEXT NOT NULL,
  submitted_at TEXT NOT NULL
);

CREATE INDEX leads_submitted_at ON leads (submitted_at DESC);
