ALTER TABLE properties ADD COLUMN reference TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX properties_reference_unique ON properties (reference) WHERE reference <> '';
