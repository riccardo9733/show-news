export type PlatformType = 'streaming' | 'cinema'

export type MediaType = 'movie' | 'series'

export type MediaTypeFilter = 'all' | MediaType

export interface Platform {
  id: number
  slug: string
  name: string
  type: PlatformType
  color: string
}

export interface CastMember {
  tmdbId?: number | null
  name: string
  character: string | null
  profileUrl: string | null
  popularity?: number | null
  order?: number | null
}

export interface TitleInfo {
  id: number
  title: string
  originalTitle: string | null
  tagline: string | null
  mediaType: MediaType
  synopsis: string
  extendedSynopsis: string
  posterUrl: string | null
  backdropUrl: string | null
  genres: string[]
  cast: CastMember[]
  director: string | null
  runtimeMinutes: number | null
  releaseYear: number | null
  voteAverage: number | null
  trailerUrl: string | null
  tmdbId: number | null
}

export interface ReleaseItem {
  id: number
  releaseDate: string
  seasonNumber: number | null
  episodeInfo: string | null
  region: string
  notes: string | null
  title: TitleInfo
  platform: Platform
}

export interface PlatformsResponse {
  platforms: Platform[]
}

export interface ReleasesResponse {
  week: string
  startDate: string
  endDate: string
  region: string
  releases: ReleaseItem[]
}

export interface SyncTmdbResponse {
  week: string
  region: string
  syncedTitles: number
  syncedReleases: number
}
