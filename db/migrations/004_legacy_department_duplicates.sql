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

DROP INDEX IF EXISTS nominations_no_duplicate_by_voter;
