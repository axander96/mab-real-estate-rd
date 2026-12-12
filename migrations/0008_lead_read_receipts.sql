CREATE TABLE lead_read_receipts (
  lead_id TEXT NOT NULL,
  reader_email TEXT NOT NULL COLLATE NOCASE,
  read_at TEXT NOT NULL,
  PRIMARY KEY (lead_id, reader_email),
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);
