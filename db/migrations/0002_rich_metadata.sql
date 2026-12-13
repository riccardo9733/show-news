-- Add rich metadata columns to titles for extended synopsis, cast, crew, media, and TMDB sync

ALTER TABLE titles ADD COLUMN original_title TEXT;
ALTER TABLE titles ADD COLUMN tagline TEXT;
ALTER TABLE titles ADD COLUMN extended_synopsis TEXT NOT NULL DEFAULT '';
ALTER TABLE titles ADD COLUMN backdrop_url TEXT;
ALTER TABLE titles ADD COLUMN cast_members TEXT NOT NULL DEFAULT '[]';
ALTER TABLE titles ADD COLUMN director TEXT;
ALTER TABLE titles ADD COLUMN runtime_minutes INTEGER;
ALTER TABLE titles ADD COLUMN release_year INTEGER;
ALTER TABLE titles ADD COLUMN vote_average REAL;
ALTER TABLE titles ADD COLUMN trailer_url TEXT;
ALTER TABLE titles ADD COLUMN tmdb_id INTEGER;

CREATE UNIQUE INDEX IF NOT EXISTS idx_titles_tmdb_media
  ON titles(tmdb_id, media_type)
  WHERE tmdb_id IS NOT NULL;
