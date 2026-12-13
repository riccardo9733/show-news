-- Idempotent seed data for local development

INSERT OR IGNORE INTO platforms (id, slug, name, type, color) VALUES
  (1, 'netflix', 'Netflix', 'streaming', '#E50914'),
  (2, 'prime', 'Prime Video', 'streaming', '#00A8E1'),
  (3, 'disney', 'Disney+', 'streaming', '#113CCF'),
  (4, 'appletv', 'Apple TV+', 'streaming', '#1D1D1F'),
  (5, 'paramount', 'Paramount+', 'streaming', '#0064FF'),
  (6, 'cinema', 'Cinema', 'cinema', '#D97706');

INSERT OR IGNORE INTO titles (id, title, media_type, synopsis, poster_url, genres) VALUES
  (1, 'The Midnight Signal', 'series', 'A deep-sea communications officer intercepts an encrypted broadcast that predates modern radio.', '/posters/midnight-signal.svg', '["Sci-Fi","Thriller"]'),
  (2, 'Winter in Turin', 'movie', 'Two estranged siblings reunite in Piedmont over a snowed-in December weekend to settle their family bookshop.', '/posters/winter-in-turin.svg', '["Drama"]'),
  (3, 'Orbital Nine', 'movie', 'An autonomous cargo tug loses contact with Earth orbit and must rely on a rookie flight controller.', '/posters/orbital-nine.svg', '["Sci-Fi","Adventure"]'),
  (4, 'The Glass Orchestra', 'series', 'Inside a historic Venetian conservatory, a new conductor uncovers decades of rivalries and missing scores.', '/posters/glass-orchestra.svg', '["Drama","Mystery"]'),
  (5, 'Starlight Express: Beyond', 'movie', 'Animated family adventure following a young astronomer racing to map a newly discovered comet.', '/posters/starlight-express.svg', '["Animation","Family"]'),
  (6, 'District 14', 'series', 'A seasoned detective and a civic data analyst untangle a city-wide transit blackout.', '/posters/district-14.svg', '["Crime","Drama"]'),
  (7, 'Echoes of Pompeii', 'movie', 'Historical drama set in the final days before the eruption, told through the eyes of a muralist.', '/posters/echoes-of-pompeii.svg', '["History","Drama"]'),
  (8, 'Solaris Harbor', 'series', 'Engineers on a floating North Sea research platform face an unscheduled winter lockdown.', '/posters/solaris-harbor.svg', '["Thriller","Sci-Fi"]'),
  (9, 'Café Lumière', 'movie', 'A lighthearted romantic comedy about a projectionist and a pastry chef sharing a courtyard.', '/posters/cafe-lumiere.svg', '["Comedy","Romance"]'),
  (10, 'The Cartographer''s Debt', 'series', 'A retired mapmaker is pulled back into an international hunt for a lost maritime chart.', '/posters/cartographers-debt.svg', '["Adventure","Mystery"]');

-- Releases spanning W49 (2026-11-30..12-06), W50 (2026-12-07..12-13), W51 (2026-12-14..12-20)
INSERT OR IGNORE INTO releases (id, title_id, platform_id, release_date, season_number, episode_info, region, notes) VALUES
  -- Previous week (2026-W49)
  (1, 10, 4, '2026-12-04', 1, 'Episodes 1-2', 'IT', 'Premiere'),
  (2, 9, 6, '2026-12-03', NULL, NULL, 'IT', 'Theatrical release'),

  -- Current week (2026-W50: 2026-12-07 to 2026-12-13)
  (3, 1, 1, '2026-12-08', 1, 'All 8 episodes', 'IT', 'Full season drop'),
  (4, 2, 6, '2026-12-10', NULL, NULL, 'IT', 'Wide theatrical release'),
  (5, 3, 2, '2026-12-11', NULL, NULL, 'IT', 'Original film'),
  (6, 4, 4, '2026-12-11', 2, 'Episode 1', 'IT', 'Weekly episodes every Friday'),
  (7, 5, 3, '2026-12-12', NULL, NULL, 'IT', 'Streaming premiere'),
  (8, 6, 5, '2026-12-13', 1, 'Episode 4', 'IT', 'Mid-season'),

  -- Next week (2026-W51: 2026-12-14 to 2026-12-20)
  (9, 7, 6, '2026-12-17', NULL, NULL, 'IT', 'Holiday theatrical release'),
  (10, 8, 1, '2026-12-18', 1, 'All 6 episodes', 'IT', 'Limited series'),
  (11, 4, 4, '2026-12-18', 2, 'Episode 2', 'IT', 'Weekly episode');
