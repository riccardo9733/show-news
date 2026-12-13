import type { Env } from './env.ts';
import type { IsoWeekRange } from './week.ts';

type MediaType = 'movie' | 'series';

interface TmdbDiscoverResult {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
}

interface TmdbDiscoverResponse {
  results?: TmdbDiscoverResult[];
}

interface TmdbGenre {
  id: number;
  name: string;
}

interface TmdbCastItem {
  id?: number;
  name: string;
  character?: string;
  profile_path?: string | null;
  popularity?: number;
  order?: number;
}

interface TmdbCrewItem {
  name: string;
  job?: string;
}

interface TmdbVideoItem {
  key: string;
  site: string;
  type: string;
  official?: boolean;
}

interface TmdbEpisodeInfo {
  air_date?: string;
  episode_number?: number;
  season_number?: number;
  name?: string;
}

interface TmdbReleaseDateEntry {
  release_date?: string;
  type?: number;
}

interface TmdbReleaseDatesByCountry {
  iso_3166_1?: string;
  release_dates?: TmdbReleaseDateEntry[];
}

interface TmdbDetailsResponse {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  tagline?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  genres?: TmdbGenre[];
  runtime?: number | null;
  episode_run_time?: number[];
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  created_by?: Array<{ name: string }>;
  last_episode_to_air?: TmdbEpisodeInfo | null;
  next_episode_to_air?: TmdbEpisodeInfo | null;
  credits?: {
    cast?: TmdbCastItem[];
    crew?: TmdbCrewItem[];
  };
  videos?: {
    results?: TmdbVideoItem[];
  };
  release_dates?: {
    results?: TmdbReleaseDatesByCountry[];
  };
}

interface SyncCandidate {
  tmdbId: number;
  mediaType: MediaType;
  platformSlug: string;
  releaseDate: string;
  notes: string;
}

export interface SyncTmdbResult {
  week: string;
  region: string;
  syncedTitles: number;
  syncedReleases: number;
}

const STREAMING_PROVIDERS: ReadonlyArray<{
  slug: string;
  providerId: number | string;
  networkId: number | string;
  notes: string;
}> = [
  {
    slug: 'netflix',
    providerId: 8,
    networkId: 213,
    notes: 'Catalogo Netflix Italia',
  },
  {
    slug: 'prime',
    providerId: 119,
    networkId: 1024,
    notes: 'Catalogo Prime Video Italia',
  },
  {
    slug: 'disney',
    providerId: 337,
    networkId: 2739,
    notes: 'Catalogo Disney+ Italia',
  },
  {
    slug: 'appletv',
    providerId: 350,
    networkId: 2552,
    notes: 'Catalogo Apple TV+ Italia',
  },
  {
    slug: 'paramount',
    providerId: 531,
    networkId: 4330,
    notes: 'Catalogo Paramount+ Italia',
  },
  {
    slug: 'hbomax',
    providerId: '1899|384',
    networkId: '49|3186',
    notes: 'Catalogo HBO Max Italia',
  },
];

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';
const TMDB_PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';

export function hasTmdbCredentials(env: Env): boolean {
  return Boolean(env.TMDB_ACCESS_TOKEN || env.TMDB_API_KEY);
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string>,
  env: Env,
): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (env.TMDB_ACCESS_TOKEN) {
    headers.Authorization = `Bearer ${env.TMDB_ACCESS_TOKEN}`;
  } else if (env.TMDB_API_KEY) {
    url.searchParams.set('api_key', env.TMDB_API_KEY);
  }

  const response = await fetch(url.toString(), { headers });
  if (!response.ok) {
    throw new Error(`TMDB ${path} returned HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

function summarizeSynopsis(overview: string): string {
  const cleaned = overview.trim();
  if (!cleaned) {
    return '';
  }
  if (cleaned.length <= 160) {
    return cleaned;
  }
  const truncated = cleaned.slice(0, 157);
  const lastSpace = truncated.lastIndexOf(' ');
  return `${(lastSpace > 80 ? truncated.slice(0, lastSpace) : truncated).trim()}...`;
}

function pickTrailerUrl(videos?: TmdbVideoItem[]): string | null {
  if (!videos || videos.length === 0) {
    return null;
  }
  const youtube = videos.filter((v) => v.site === 'YouTube' && v.key);
  const officialTrailer =
    youtube.find((v) => v.type === 'Trailer' && v.official) ??
    youtube.find((v) => v.type === 'Trailer') ??
    youtube.find((v) => v.type === 'Teaser') ??
    youtube[0];
  return officialTrailer
    ? `https://www.youtube.com/watch?v=${officialTrailer.key}`
    : null;
}

function extractDirector(
  details: TmdbDetailsResponse,
  mediaType: MediaType,
): string | null {
  if (mediaType === 'movie') {
    const directors = (details.credits?.crew ?? [])
      .filter((c) => c.job === 'Director')
      .map((c) => c.name);
    return directors.length > 0 ? directors.slice(0, 2).join(', ') : null;
  }
  const creators = (details.created_by ?? []).map((c) => c.name);
  return creators.length > 0 ? creators.slice(0, 2).join(', ') : null;
}

function extractReleaseYear(
  details: TmdbDetailsResponse,
  fallbackDate: string,
): number | null {
  const rawDate = details.release_date || details.first_air_date || fallbackDate;
  const match = /^(\d{4})/.exec(rawDate);
  return match ? Number(match[1]) : null;
}

function clampToWeek(dateStr: string | undefined, weekRange: IsoWeekRange): string {
  if (
    dateStr &&
    dateStr >= weekRange.startDate &&
    dateStr <= weekRange.endDate
  ) {
    return dateStr;
  }
  return weekRange.startDate;
}

function extractItalianReleaseDate(
  details: TmdbDetailsResponse,
  weekRange: IsoWeekRange,
  preferredTypes: ReadonlyArray<number>,
): string | null {
  const italy = (details.release_dates?.results ?? []).find(
    (entry) => entry.iso_3166_1 === 'IT',
  );
  if (!italy?.release_dates?.length) {
    return null;
  }

  const allowedTypes = new Set(preferredTypes);
  const inWeek = italy.release_dates
    .map((entry) => ({
      date: entry.release_date?.slice(0, 10) ?? '',
      type: entry.type ?? 0,
    }))
    .filter(
      (entry) =>
        allowedTypes.has(entry.type) &&
        entry.date >= weekRange.startDate &&
        entry.date <= weekRange.endDate,
    );

  if (inWeek.length === 0) {
    return null;
  }

  // Prefer earlier position in preferredTypes, then earliest date in the week
  inWeek.sort((a, b) => {
    const rankA = preferredTypes.indexOf(a.type);
    const rankB = preferredTypes.indexOf(b.type);
    if (rankA !== rankB) {
      return rankA - rankB;
    }
    return a.date.localeCompare(b.date);
  });

  return inWeek[0].date;
}

function extractEpisodeInWeek(
  details: TmdbDetailsResponse,
  weekRange: IsoWeekRange,
): {
  airDate: string | null;
  seasonNumber: number | null;
  episodeInfo: string | null;
} {
  const candidates = [details.next_episode_to_air, details.last_episode_to_air];
  const matched = candidates.find(
    (ep) =>
      ep?.air_date &&
      ep.air_date >= weekRange.startDate &&
      ep.air_date <= weekRange.endDate,
  );
  const chosen = matched ?? details.next_episode_to_air ?? details.last_episode_to_air;

  const seasonNumber =
    typeof chosen?.season_number === 'number' ? chosen.season_number : null;
  const episodeNumber =
    typeof chosen?.episode_number === 'number' ? chosen.episode_number : null;

  let episodeInfo: string | null = null;
  if (episodeNumber !== null) {
    episodeInfo = chosen?.name
      ? `Episodio ${episodeNumber}: ${chosen.name}`
      : `Episodio ${episodeNumber}`;
  }

  return {
    airDate: matched?.air_date ?? null,
    seasonNumber,
    episodeInfo,
  };
}

export async function syncTmdbForWeek(
  env: Env,
  weekRange: IsoWeekRange,
): Promise<SyncTmdbResult> {
  const platformRows = await env.DB.prepare(
    'SELECT id, slug FROM platforms',
  ).all<{ id: number; slug: string }>();

  const platformIdBySlug = new Map<string, number>();
  for (const row of platformRows.results ?? []) {
    platformIdBySlug.set(row.slug, row.id);
  }

  const candidates: SyncCandidate[] = [];

  // 1. Italian Cinema releases (with_release_type 2=Limited, 3=Theatrical in IT)
  const cinemaData = await tmdbFetch<TmdbDiscoverResponse>(
    '/discover/movie',
    {
      language: 'it-IT',
      region: 'IT',
      sort_by: 'popularity.desc',
      with_release_type: '2|3',
      'release_date.gte': weekRange.startDate,
      'release_date.lte': weekRange.endDate,
    },
    env,
  );

  for (const item of (cinemaData.results ?? []).slice(0, 6)) {
    candidates.push({
      tmdbId: item.id,
      mediaType: 'movie',
      platformSlug: 'cinema',
      releaseDate: clampToWeek(item.release_date, weekRange),
      notes: 'Uscita nelle sale italiane',
    });
  }

  // 2. Italian Streaming releases (Movies via watch_provider + TV via network/watch_provider)
  for (const provider of STREAMING_PROVIDERS) {
    const [movieRes, tvRes] = await Promise.all([
      tmdbFetch<TmdbDiscoverResponse>(
        '/discover/movie',
        {
          language: 'it-IT',
          region: 'IT',
          watch_region: 'IT',
          with_watch_providers: String(provider.providerId),
          with_watch_monetization_types: 'flatrate',
          with_release_type: '4',
          sort_by: 'popularity.desc',
          'release_date.gte': weekRange.startDate,
          'release_date.lte': weekRange.endDate,
        },
        env,
      ),
      tmdbFetch<TmdbDiscoverResponse>(
        '/discover/tv',
        {
          language: 'it-IT',
          with_networks: String(provider.networkId),
          sort_by: 'popularity.desc',
          'air_date.gte': weekRange.startDate,
          'air_date.lte': weekRange.endDate,
        },
        env,
      ),
    ]);

    for (const item of (movieRes.results ?? []).slice(0, 3)) {
      candidates.push({
        tmdbId: item.id,
        mediaType: 'movie',
        platformSlug: provider.slug,
        releaseDate: clampToWeek(item.release_date, weekRange),
        notes: provider.notes,
      });
    }

    for (const item of (tvRes.results ?? []).slice(0, 4)) {
      candidates.push({
        tmdbId: item.id,
        mediaType: 'series',
        platformSlug: provider.slug,
        releaseDate: clampToWeek(item.first_air_date, weekRange),
        notes: provider.notes,
      });
    }
  }

  // Deduplicate detail fetches by (tmdbId, mediaType) to stay within Cloudflare's 50 subrequest limit
  const uniqueMedia = new Map<string, { tmdbId: number; mediaType: MediaType }>();
  for (const c of candidates) {
    const key = `${c.mediaType}:${c.tmdbId}`;
    if (!uniqueMedia.has(key)) {
      uniqueMedia.set(key, { tmdbId: c.tmdbId, mediaType: c.mediaType });
    }
  }

  const detailsByKey = new Map<string, TmdbDetailsResponse>();
  const limitedMedia = Array.from(uniqueMedia.entries()).slice(0, 36);

  await Promise.all(
    limitedMedia.map(async ([key, entry]) => {
      const endpoint =
        entry.mediaType === 'movie'
          ? `/movie/${entry.tmdbId}`
          : `/tv/${entry.tmdbId}`;
      const details = await tmdbFetch<TmdbDetailsResponse>(
        endpoint,
        {
          language: 'it-IT',
          append_to_response:
            entry.mediaType === 'movie'
              ? 'credits,videos,release_dates'
              : 'credits,videos',
        },
        env,
      );
      detailsByKey.set(key, details);
    }),
  );

  let syncedTitles = 0;
  let syncedReleases = 0;

  for (const candidate of candidates) {
    const platformId = platformIdBySlug.get(candidate.platformSlug);
    if (!platformId) {
      continue;
    }
    const key = `${candidate.mediaType}:${candidate.tmdbId}`;
    const details = detailsByKey.get(key);
    if (!details) {
      continue;
    }

    const titleText =
      (candidate.mediaType === 'movie' ? details.title : details.name) ??
      'Titolo sconosciuto';
    const originalTitle =
      (candidate.mediaType === 'movie'
        ? details.original_title
        : details.original_name) ?? null;
    const extendedSynopsis = (details.overview ?? '').trim();
    const shortSynopsis = summarizeSynopsis(extendedSynopsis);
    const posterUrl = details.poster_path
      ? `${TMDB_POSTER_BASE}${details.poster_path}`
      : null;
    const backdropUrl = details.backdrop_path
      ? `${TMDB_BACKDROP_BASE}${details.backdrop_path}`
      : null;
    const genresJson = JSON.stringify(
      (details.genres ?? []).map((g) => g.name),
    );
    const castJson = JSON.stringify(
      (details.credits?.cast ?? [])
        .slice(0, 10)
        .map((member) => ({
          tmdbId: typeof member.id === 'number' ? member.id : null,
          name: member.name,
          character: member.character ?? null,
          profileUrl: member.profile_path
            ? `${TMDB_PROFILE_BASE}${member.profile_path}`
            : null,
          popularity:
            typeof member.popularity === 'number' && member.popularity > 0
              ? Math.round(member.popularity * 100) / 100
              : null,
          order: typeof member.order === 'number' ? member.order : null,
        })),
    );
    const director = extractDirector(details, candidate.mediaType);
    const runtimeMinutes =
      candidate.mediaType === 'movie'
        ? (details.runtime ?? null)
        : (details.episode_run_time?.[0] ?? null);
    const releaseYear = extractReleaseYear(details, candidate.releaseDate);
    const voteAverage =
      typeof details.vote_average === 'number' && details.vote_average > 0
        ? Math.round(details.vote_average * 10) / 10
        : null;
    const trailerUrl = pickTrailerUrl(details.videos?.results);
    const tagline = details.tagline?.trim() ? details.tagline.trim() : null;

    const seriesEpisode =
      candidate.mediaType === 'series'
        ? extractEpisodeInWeek(details, weekRange)
        : { airDate: null, seasonNumber: null, episodeInfo: null };

    const italianMovieReleaseDate =
      candidate.mediaType === 'movie'
        ? extractItalianReleaseDate(
            details,
            weekRange,
            candidate.platformSlug === 'cinema' ? [3, 2] : [4],
          )
        : null;

    const effectiveReleaseDate =
      italianMovieReleaseDate ?? seriesEpisode.airDate ?? candidate.releaseDate;

    const upsertResult = await env.DB.prepare(
      `
      INSERT INTO titles (
        tmdb_id, media_type, title, original_title, tagline,
        synopsis, extended_synopsis, poster_url, backdrop_url,
        genres, cast_members, director, runtime_minutes,
        release_year, vote_average, trailer_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(tmdb_id, media_type) WHERE tmdb_id IS NOT NULL DO UPDATE SET
        title = excluded.title,
        original_title = excluded.original_title,
        tagline = excluded.tagline,
        synopsis = excluded.synopsis,
        extended_synopsis = excluded.extended_synopsis,
        poster_url = excluded.poster_url,
        backdrop_url = excluded.backdrop_url,
        genres = excluded.genres,
        cast_members = excluded.cast_members,
        director = excluded.director,
        runtime_minutes = excluded.runtime_minutes,
        release_year = excluded.release_year,
        vote_average = excluded.vote_average,
        trailer_url = excluded.trailer_url
      RETURNING id
      `,
    )
      .bind(
        candidate.tmdbId,
        candidate.mediaType,
        titleText,
        originalTitle,
        tagline,
        shortSynopsis,
        extendedSynopsis,
        posterUrl,
        backdropUrl,
        genresJson,
        castJson,
        director,
        runtimeMinutes,
        releaseYear,
        voteAverage,
        trailerUrl,
      )
      .first<{ id: number }>();

    if (!upsertResult) {
      continue;
    }
    syncedTitles += 1;

    const existingRelease = await env.DB.prepare(
      `
      SELECT id, release_date FROM releases
      WHERE title_id = ? AND platform_id = ? AND region = 'IT'
        AND release_date >= ? AND release_date <= ?
      LIMIT 1
      `,
    )
      .bind(
        upsertResult.id,
        platformId,
        weekRange.startDate,
        weekRange.endDate,
      )
      .first<{ id: number; release_date: string }>();

    if (existingRelease) {
      if (existingRelease.release_date !== effectiveReleaseDate) {
        await env.DB.prepare(
          `
          UPDATE releases
          SET release_date = ?, season_number = ?, episode_info = ?, notes = ?
          WHERE id = ?
          `,
        )
          .bind(
            effectiveReleaseDate,
            seriesEpisode.seasonNumber,
            seriesEpisode.episodeInfo,
            candidate.notes,
            existingRelease.id,
          )
          .run();
        syncedReleases += 1;
      }
    } else {
      await env.DB.prepare(
        `
        INSERT INTO releases (
          title_id, platform_id, release_date, season_number, episode_info, region, notes
        )
        VALUES (?, ?, ?, ?, ?, 'IT', ?)
        `,
      )
        .bind(
          upsertResult.id,
          platformId,
          effectiveReleaseDate,
          seriesEpisode.seasonNumber,
          seriesEpisode.episodeInfo,
          candidate.notes,
        )
        .run();
      syncedReleases += 1;
    }
  }

  // Once real TMDB titles are synced, remove fictional placeholder seed releases
  if (syncedTitles > 0) {
    await env.DB.prepare(
      `
      DELETE FROM releases
      WHERE title_id IN (SELECT id FROM titles WHERE tmdb_id IS NULL)
      `,
    ).run();
  }

  return {
    week: weekRange.week,
    region: 'IT',
    syncedTitles,
    syncedReleases,
  };
}
