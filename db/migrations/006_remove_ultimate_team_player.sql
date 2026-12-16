UPDATE ballot_categories
   SET is_enabled = FALSE,
       updated_at = now()
 WHERE category_key = 'team-player'
    OR title = 'Ultimate Team Player';

UPDATE ballot_categories
   SET description = 'Engaging, entertaining, or memorable online presence (Respecting personal privacy and comfort).',
       updated_at = now()
 WHERE category_key = 'social-media-personality'
    OR title = 'Social Media Personality of the Year';
