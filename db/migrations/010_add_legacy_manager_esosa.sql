INSERT INTO staff_roster(email, display_name, role, active)
VALUES ('esosaodia@r4cglobal.org', 'Esosa Odia', 'manager', TRUE)
ON CONFLICT (email) DO UPDATE
  SET display_name = CASE
        WHEN staff_roster.display_name = '' THEN EXCLUDED.display_name
        ELSE staff_roster.display_name
      END,
      role = 'manager',
      active = TRUE;
