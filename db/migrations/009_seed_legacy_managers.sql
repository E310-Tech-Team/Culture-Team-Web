INSERT INTO staff_roster(email, display_name, role, active)
VALUES
  ('ojobanjo@r4cglobal.org', 'Ojo Banjo', 'manager', TRUE),
  ('akinwaleoluwafemi@r4cglobal.org', 'Akinwale Oluwafemi', 'manager', TRUE),
  ('victoryadudu@r4cglobal.org', 'Victory Adudu', 'manager', TRUE),
  ('olawaleolatujoye@r4cglobal.org', 'Olawale Olatujoye', 'manager', TRUE),
  ('obafemifunmilola@r4cglobal.org', 'Obafemi Funmilola', 'manager', TRUE),
  ('dolapolope@r4cglobal.org', 'Dolapo Lope', 'manager', TRUE),
  ('akinrolabuvictor@r4cglobal.org', 'Akinrolabu Victor', 'manager', TRUE),
  ('mayowaemmanuel@r4cglobal.org', 'Mayowa Emmanuel', 'manager', TRUE),
  ('akinyemigideon@r4cglobal.org', 'Akinyemi Gideon', 'manager', TRUE),
  ('olorungbemidennis@r4cglobal.org', 'Olorungbemi Dennis', 'manager', TRUE),
  ('nwajinmankechi@r4cglobal.org', 'Nwajinma Nkechi', 'manager', TRUE),
  ('easyolatunji@r4cglobal.org', 'Easy Olatunji', 'manager', TRUE),
  ('temidayoayeni@r4cglobal.org', 'Temidayo Ayeni', 'manager', TRUE),
  ('adudumichelle@r4cglobal.org', 'Adudu Michelle', 'manager', TRUE),
  ('priscillapeter@r4cglobal.org', 'Priscilla Peter', 'manager', TRUE)
ON CONFLICT (email) DO UPDATE
  SET display_name = CASE
        WHEN staff_roster.display_name = '' THEN EXCLUDED.display_name
        ELSE staff_roster.display_name
      END,
      role = 'manager',
      active = TRUE;
