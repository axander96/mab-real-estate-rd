ALTER TABLE team_members
ADD COLUMN can_edit_bio INTEGER NOT NULL DEFAULT 0 CHECK (can_edit_bio IN (0, 1));
