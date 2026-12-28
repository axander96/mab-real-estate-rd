ALTER TABLE team_members
ADD COLUMN can_edit_photo INTEGER NOT NULL DEFAULT 0 CHECK (can_edit_photo IN (0, 1));
