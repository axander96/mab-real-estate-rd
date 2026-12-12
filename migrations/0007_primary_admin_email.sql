UPDATE team_members
SET email = 'contacto@mabrealestaterd.com',
    updated_at = datetime('now')
WHERE id = 'mab-primary-admin'
  AND role = 'admin'
  AND email = 'america@mabrealestaterd.com' COLLATE NOCASE;
