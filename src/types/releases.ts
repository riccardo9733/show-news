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

export interface TitleInfo {
  id: number
  title: string
  mediaType: MediaType
  synopsis: string
  posterUrl: string | null
  genres: string[]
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
