-- A second inbox for someone who cannot open their work one. Only an admin links it, and it belongs to one person.
ALTER TABLE staff_roster ADD COLUMN IF NOT EXISTS personal_email TEXT UNIQUE;

-- The address a code went to. `email` stays the work email it signs the person in as, or '' when the address is nobody's.
ALTER TABLE vote_email_proofs ADD COLUMN IF NOT EXISTS sent_to TEXT;
-- Codes are counted for each inbox.
CREATE INDEX IF NOT EXISTS vote_email_proofs_sent_to_idx ON vote_email_proofs ((coalesce(sent_to, email)), created_at);
