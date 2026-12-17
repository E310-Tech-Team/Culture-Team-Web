-- The last day of each stage, shown to staff. Information only: nothing opens or closes by itself.
ALTER TABLE ballot_settings
  ADD COLUMN IF NOT EXISTS nominations_close_on DATE,
  ADD COLUMN IF NOT EXISTS voting_closes_on DATE;
