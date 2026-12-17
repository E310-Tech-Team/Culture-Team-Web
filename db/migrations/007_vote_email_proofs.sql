-- Every migration runs on every update, and 003 drops the tables of the first code-by-email flow,
-- so this table must not take one of their names.
CREATE TABLE IF NOT EXISTS vote_email_proofs (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  code_expires_at TIMESTAMPTZ NOT NULL,
  proven_until TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS vote_email_proofs_email_idx ON vote_email_proofs(email, created_at);
