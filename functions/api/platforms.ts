import type { Env } from '../lib/env.ts';
import { errorResponse, jsonResponse } from '../lib/http.ts';

interface PlatformRow {
  id: number;
  slug: string;
  name: string;
  type: 'streaming' | 'cinema';
  color: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const { results } = await context.env.DB.prepare(
      'SELECT id, slug, name, type, color FROM platforms ORDER BY id ASC',
    ).all<PlatformRow>();

    return jsonResponse(
      { platforms: results ?? [] },
      200,
      { 'Cache-Control': 'public, max-age=300' },
    );
  } catch (err) {
    console.error('GET /api/platforms failed:', err);
    return errorResponse('Failed to load platforms.', 500);
  }
};
