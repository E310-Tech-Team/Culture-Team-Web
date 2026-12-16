UPDATE ballot_categories
   SET is_enabled = FALSE,
       updated_at = now()
 WHERE category_key = 'team-player'
    OR title = 'Ultimate Team Player';

UPDATE ballot_categories
   SET description = 'Engaging, entertaining, or memorable online presence (respecting personal privacy and comfort). Familiar online presence for the office',
       updated_at = now()
 WHERE category_key = 'social-media-personality'
    OR title = 'Social Media Personality of the Year';
