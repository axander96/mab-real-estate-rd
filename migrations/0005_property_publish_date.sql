ALTER TABLE properties ADD COLUMN published_at TEXT;

UPDATE properties
SET published_at = created_at
WHERE status = 'published';

CREATE INDEX properties_status_published_at ON properties (status, published_at DESC);
