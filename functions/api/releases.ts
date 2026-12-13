import type { Env } from '../lib/env.ts';
import { errorResponse, jsonResponse } from '../lib/http.ts';
import { hasTmdbCredentials, syncTmdbForWeek } from '../lib/tmdbSync.ts';
import { getIsoWeekRange } from '../lib/week.ts';

type MediaType = 'movie' | 'series';
type MediaTypeFilter = 'all' | MediaType;

interface CastMember {
  tmdbId?: number | null;
  name: string;
  character: string | null;
  profileUrl: string | null;
  popularity?: number | null;
  order?: number | null;
}

interface ReleaseQueryRow {
  release_id: number;
  release_date: string;
  season_number: number | null;
  episode_info: string | null;
  region: string;
  notes: string | null;
  title_id: number;
  title_name: string;
  original_title: string | null;
  tagline: string | null;
  media_type: MediaType;
  synopsis: string;
  extended_synopsis: string;
  poster_url: string | null;
  backdrop_url: string | null;
  genres: string;
  cast_members: string;
  director: string | null;
  runtime_minutes: number | null;
  release_year: number | null;
  vote_average: number | null;
  trailer_url: string | null;
  tmdb_id: number | null;
  platform_id: number;
  platform_slug: string;
  platform_name: string;
  platform_type: 'streaming' | 'cinema';
  platform_color: string;
}

function parseGenres(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

function parseCast(raw: string): CastMember[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as Record<string, unknown>).name === 'string',
      )
      .map((item) => ({
        tmdbId: typeof item.tmdbId === 'number' ? item.tmdbId : null,
        name: item.name as string,
        character: typeof item.character === 'string' ? item.character : null,
        profileUrl:
          typeof item.profileUrl === 'string' ? item.profileUrl : null,
        popularity:
          typeof item.popularity === 'number' ? item.popularity : null,
        order: typeof item.order === 'number' ? item.order : null,
      }));
  } catch {
    return [];
  }
}

function parsePlatformFilter(url: URL): string[] {
  const rawValues = url.searchParams.getAll('platform');
  const slugs = rawValues
    .flatMap((value) => value.split(','))
    .map((slug) => slug.trim().toLowerCase())
    .filter((slug) => slug.length > 0);
  return Array.from(new Set(slugs));
}

function parseMediaTypeFilter(raw: string | null): MediaTypeFilter | null {
  if (!raw || raw.trim() === '') {
    return 'all';
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'all' || normalized === 'movie' || normalized === 'series') {
    return normalized;
  }
  return null;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);

  const weekRange = getIsoWeekRange(url.searchParams.get('week'));
  if (!weekRange) {
    return errorResponse(
      'Invalid week format. Expected YYYY-Www (e.g. 2026-W50).',
      400,
    );
  }

  const mediaType = parseMediaTypeFilter(url.searchParams.get('type'));
  if (!mediaType) {
    return errorResponse(
      'Invalid type parameter. Expected all, movie, or series.',
      400,
    );
  }

  const platformSlugs = parsePlatformFilter(url);
  const region =
    (url.searchParams.get('region') ?? 'IT').trim().toUpperCase() || 'IT';

  const conditions: string[] = [
    'r.release_date >= ?',
    'r.release_date <= ?',
    'r.region = ?',
  ];
  const bindings: Array<string | number> = [
    weekRange.startDate,
    weekRange.endDate,
    region,
  ];

  if (mediaType !== 'all') {
    conditions.push('t.media_type = ?');
    bindings.push(mediaType);
  }

  if (platformSlugs.length > 0) {
    const placeholders = platformSlugs.map(() => '?').join(', ');
    conditions.push(`p.slug IN (${placeholders})`);
    bindings.push(...platformSlugs);
  }

  const sql = `
    SELECT
      r.id AS release_id,
      r.release_date,
      r.season_number,
      r.episode_info,
      r.region,
      r.notes,
      t.id AS title_id,
      t.title AS title_name,
      t.original_title,
      t.tagline,
      t.media_type,
      t.synopsis,
      t.extended_synopsis,
      t.poster_url,
      t.backdrop_url,
      t.genres,
      t.cast_members,
      t.director,
      t.runtime_minutes,
      t.release_year,
      t.vote_average,
      t.trailer_url,
      t.tmdb_id,
      p.id AS platform_id,
      p.slug AS platform_slug,
      p.name AS platform_name,
      p.type AS platform_type,
      p.color AS platform_color
    FROM releases r
    INNER JOIN titles t ON r.title_id = t.id
    INNER JOIN platforms p ON r.platform_id = p.id
    WHERE ${conditions.join(' AND ')}
    ORDER BY r.release_date ASC, p.id ASC, t.title ASC
  `;

  try {
    if (region === 'IT' && hasTmdbCredentials(context.env)) {
      const syncCheck = await context.env.DB.prepare(
        `
        SELECT
          COUNT(*) AS cnt,
          SUM(
            CASE
              WHEN t.cast_members != '[]' AND t.cast_members NOT LIKE '%"popularity":%'
              THEN 1
              ELSE 0
            END
          ) AS missing_popularity
        FROM releases r
        INNER JOIN titles t ON r.title_id = t.id
        WHERE r.release_date >= ? AND r.release_date <= ? AND r.region = 'IT' AND t.tmdb_id IS NOT NULL
        `,
      )
        .bind(weekRange.startDate, weekRange.endDate)
        .first<{ cnt: number; missing_popularity: number | null }>();

      if (
        !syncCheck ||
        syncCheck.cnt === 0 ||
        (syncCheck.missing_popularity ?? 0) > 0
      ) {
        try {
          await syncTmdbForWeek(context.env, weekRange);
        } catch (syncErr) {
          console.error('Auto TMDB sync failed:', syncErr);
        }
      }
    }

    const { results } = await context.env.DB.prepare(sql)
      .bind(...bindings)
      .all<ReleaseQueryRow>();

    const releases = (results ?? []).map((row) => ({
      id: row.release_id,
      releaseDate: row.release_date,
      seasonNumber: row.season_number,
      episodeInfo: row.episode_info,
      region: row.region,
      notes: row.notes,
      title: {
        id: row.title_id,
        title: row.title_name,
        originalTitle: row.original_title,
        tagline: row.tagline,
        mediaType: row.media_type,
        synopsis: row.synopsis,
        extendedSynopsis: row.extended_synopsis,
        posterUrl: row.poster_url,
        backdropUrl: row.backdrop_url,
        genres: parseGenres(row.genres),
        cast: parseCast(row.cast_members),
        director: row.director,
        runtimeMinutes: row.runtime_minutes,
        releaseYear: row.release_year,
        voteAverage: row.vote_average,
        trailerUrl: row.trailer_url,
        tmdbId: row.tmdb_id,
      },
      platform: {
        id: row.platform_id,
        slug: row.platform_slug,
        name: row.platform_name,
        type: row.platform_type,
        color: row.platform_color,
      },
    }));

    return jsonResponse(
      {
        week: weekRange.week,
        startDate: weekRange.startDate,
        endDate: weekRange.endDate,
        region,
        releases,
      },
      200,
      { 'Cache-Control': 'public, max-age=60' },
    );
  } catch (err) {
    console.error('GET /api/releases failed:', err);
    return errorResponse('Failed to load releases.', 500);
  }
};
