import type { Env } from '../lib/env.ts';
import { errorResponse, jsonResponse } from '../lib/http.ts';
import { hasTmdbCredentials, syncTmdbForWeek } from '../lib/tmdbSync.ts';
import { getIsoWeekRange } from '../lib/week.ts';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!hasTmdbCredentials(context.env)) {
    return errorResponse(
      'TMDB non configurato. Imposta TMDB_ACCESS_TOKEN o TMDB_API_KEY in .dev.vars (locale) o nelle variabili d’ambiente di Cloudflare Pages.',
      503,
    );
  }

  const url = new URL(context.request.url);
  const weekRange = getIsoWeekRange(url.searchParams.get('week'));
  if (!weekRange) {
    return errorResponse(
      'Invalid week format. Expected YYYY-Www (e.g. 2026-W50).',
      400,
    );
  }

  try {
    const result = await syncTmdbForWeek(context.env, weekRange);
    return jsonResponse(result);
  } catch (err) {
    console.error('POST /api/sync-tmdb failed:', err);
    return errorResponse(
      err instanceof Error ? err.message : 'TMDB sync failed.',
      500,
    );
  }
};
