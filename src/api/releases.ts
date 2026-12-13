import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  MediaTypeFilter,
  PlatformsResponse,
  ReleasesResponse,
  SyncTmdbResponse,
} from '@/types/releases'

export interface ReleasesQueryParams {
  week: string
  platforms: string[]
  type: MediaTypeFilter
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  const contentType = response.headers.get('content-type') ?? ''

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    if (contentType.includes('application/json')) {
      try {
        const body = (await response.json()) as { error?: string }
        if (body.error) {
          message = body.error
        }
      } catch {
        // Ignore JSON parse errors on non-JSON error responses
      }
    }
    throw new Error(message)
  }

  if (!contentType.includes('application/json')) {
    throw new Error(
      'API endpoint returned HTML instead of JSON. Start the Pages Functions server with "npm run pages:dev".',
    )
  }

  return (await response.json()) as T
}

export function fetchPlatforms(): Promise<PlatformsResponse> {
  return fetchJson<PlatformsResponse>('/api/platforms')
}

export function fetchReleases(
  params: ReleasesQueryParams,
): Promise<ReleasesResponse> {
  const search = new URLSearchParams()
  search.set('week', params.week)
  if (params.type !== 'all') {
    search.set('type', params.type)
  }
  if (params.platforms.length > 0) {
    search.set('platform', params.platforms.join(','))
  }
  return fetchJson<ReleasesResponse>(`/api/releases?${search.toString()}`)
}

export function syncTmdbWeek(week: string): Promise<SyncTmdbResponse> {
  const search = new URLSearchParams({ week })
  return fetchJson<SyncTmdbResponse>(`/api/sync-tmdb?${search.toString()}`, {
    method: 'POST',
  })
}

export function usePlatformsQuery() {
  return useQuery({
    queryKey: ['platforms'],
    queryFn: fetchPlatforms,
    staleTime: 5 * 60 * 1000,
  })
}

export function useReleasesQuery(params: ReleasesQueryParams) {
  return useQuery({
    queryKey: ['releases', params.week, params.platforms, params.type],
    queryFn: () => fetchReleases(params),
  })
}

export function useSyncTmdbMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (week: string) => syncTmdbWeek(week),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['releases'] })
    },
  })
}
