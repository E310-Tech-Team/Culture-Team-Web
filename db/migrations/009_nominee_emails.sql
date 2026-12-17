-- Who was nominated, as their staff_roster emails. Empty when the name is not on the staff list.
ALTER TABLE nominations ADD COLUMN IF NOT EXISTS nominee_emails TEXT[] NOT NULL DEFAULT '{}';
