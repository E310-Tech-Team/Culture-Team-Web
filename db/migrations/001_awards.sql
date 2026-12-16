CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin')),
  display_name TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS staff_roster (
  email TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('staff', 'manager')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_sessions_user_id_idx ON auth_sessions(user_id);
CREATE INDEX IF NOT EXISTS auth_sessions_expiry_idx ON auth_sessions(expires_at);

CREATE TABLE IF NOT EXISTS staff_email_otp_challenges (
  email TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('nominations', 'finalists')),
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  send_count INTEGER NOT NULL DEFAULT 1,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY(email, purpose)
);

ALTER TABLE staff_email_otp_challenges
  ADD COLUMN IF NOT EXISTS send_count INTEGER NOT NULL DEFAULT 1;
ALTER TABLE staff_email_otp_challenges
  ADD COLUMN IF NOT EXISTS window_started_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS staff_email_otp_expiry_idx ON staff_email_otp_challenges(expires_at);

CREATE TABLE IF NOT EXISTS staff_email_sessions (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('nominations', 'finalists')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS staff_email_sessions_expiry_idx ON staff_email_sessions(expires_at);

CREATE TABLE IF NOT EXISTS nominations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id TEXT UNIQUE,
  award_track TEXT NOT NULL CHECK (award_track IN ('legacy', 'community')),
  award_category TEXT NOT NULL,
  nominee_name TEXT NOT NULL,
  nominee_department TEXT NOT NULL DEFAULT '',
  nomination_reason TEXT NOT NULL DEFAULT '',
  friendship_clique_members TEXT NOT NULL DEFAULT '',
  selected_legacy_pillars JSONB NOT NULL DEFAULT '[]'::jsonb,
  nominator_role TEXT NOT NULL DEFAULT 'staff',
  nominator_name TEXT NOT NULL DEFAULT '',
  nominator_email TEXT NOT NULL DEFAULT '',
  nominator_department TEXT NOT NULL DEFAULT '',
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  voter_email TEXT,
  legacy_responses JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS nominations_no_duplicate_by_voter_department
  ON nominations(
    lower(trim(voter_email)),
    award_track,
    award_category,
    lower(trim(nominee_name)),
    (CASE
      WHEN award_track = 'legacy' THEN lower(trim(nominee_department))
      ELSE ''
    END)
  );
CREATE INDEX IF NOT EXISTS nominations_category_idx ON nominations(award_track, award_category);
CREATE INDEX IF NOT EXISTS nominations_voter_idx ON nominations(lower(trim(voter_email)));

CREATE TABLE IF NOT EXISTS ballot_settings (
  singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton),
  title TEXT NOT NULL DEFAULT 'End-of-Year Finalists',
  instructions TEXT NOT NULL DEFAULT 'Choose one finalist in each category.',
  is_live BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO ballot_settings(singleton) VALUES (TRUE) ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS ballot_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS finalists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES ballot_categories(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(category_id, display_name)
);

CREATE TABLE IF NOT EXISTS finalist_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voter_email TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES ballot_categories(id) ON DELETE CASCADE,
  finalist_id UUID NOT NULL REFERENCES finalists(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS finalist_votes_one_per_category
  ON finalist_votes(lower(trim(voter_email)), category_id);
CREATE INDEX IF NOT EXISTS finalist_votes_category_idx ON finalist_votes(category_id);
