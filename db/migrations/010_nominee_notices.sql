-- Tells people which awards they were nominated for. Off until an admin turns it on.
ALTER TABLE ballot_settings ADD COLUMN IF NOT EXISTS tell_nominees BOOLEAN NOT NULL DEFAULT FALSE;

-- One row for each award a person was told about, so nobody is told twice. Emails are staff_roster emails.
CREATE TABLE IF NOT EXISTS nominee_notices (
  email TEXT NOT NULL,
  award_category TEXT NOT NULL,
  told_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (email, award_category)
);
