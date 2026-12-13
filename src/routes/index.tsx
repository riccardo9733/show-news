import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Divider } from '@astryxdesign/core/Divider'
import { Heading } from '@astryxdesign/core/Heading'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Layout } from '@astryxdesign/core/Layout'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import {
  usePlatformsQuery,
  useReleasesQuery,
  useSyncTmdbMutation,
} from '@/api/releases'
import { RefreshIcon } from '@/components/MediaIcons'
import { PlatformFilterBar } from '@/components/PlatformFilterBar'
import { ReleaseDetailDrawer } from '@/components/ReleaseDetailDrawer'
import { ReleaseSchedule } from '@/components/ReleaseSchedule'
import { WeeklyActorsView } from '@/components/WeeklyActorsView'
import {
  formatWeekRangeLabel,
  getCurrentIsoWeek,
  getIsoWeekRangeDates,
  isValidIsoWeek,
  shiftIsoWeek,
} from '@/lib/week'
import type { MediaTypeFilter, ReleaseItem } from '@/types/releases'

export type HomeViewMode = 'schedule' | 'actors'

export interface HomeSearchParams {
  week?: string
  platform?: string[]
  type?: MediaTypeFilter
  view?: HomeViewMode
}

function normalizePlatformSearch(raw: unknown): string[] | undefined {
  if (!raw) {
    return undefined
  }
  const list = Array.isArray(raw) ? raw : [raw]
  const slugs = list
    .flatMap((item) => (typeof item === 'string' ? item.split(',') : []))
    .map((slug) => slug.trim().toLowerCase())
    .filter((slug) => slug.length > 0)
  const unique = Array.from(new Set(slugs))
  return unique.length > 0 ? unique : undefined
}

function normalizeTypeSearch(raw: unknown): MediaTypeFilter | undefined {
  if (raw === 'movie' || raw === 'series') {
    return raw
  }
  return undefined
}

function normalizeViewSearch(raw: unknown): HomeViewMode | undefined {
  if (raw === 'actors') {
    return 'actors'
  }
  return undefined
}

function matchesSearch(release: ReleaseItem, query: string): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) {
    return true
  }
  const fields = [
    release.title.title,
    release.title.originalTitle ?? '',
    release.title.director ?? '',
    ...release.title.genres,
    ...release.title.cast.map((member) => member.name),
  ]
  return fields.some((field) => field.toLowerCase().includes(normalized))
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearchParams => {
    const rawWeek = typeof search.week === 'string' ? search.week.trim() : ''
    const week = rawWeek && isValidIsoWeek(rawWeek) ? rawWeek : undefined
    const platform = normalizePlatformSearch(search.platform)
    const type = normalizeTypeSearch(search.type)
    const view = normalizeViewSearch(search.view)
    return { week, platform, type, view }
  },
  component: HomePage,
})

function HomePage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const [selectedRelease, setSelectedRelease] = useState<ReleaseItem | null>(
    null,
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const isMobile = useMediaQuery('(max-width: 640px)')
  const currentIsoWeek = getCurrentIsoWeek()
  const activeWeek = search.week ?? currentIsoWeek
  const selectedPlatforms = search.platform ?? []
  const mediaType: MediaTypeFilter = search.type ?? 'all'
  const viewMode: HomeViewMode = search.view ?? 'schedule'
  const isCurrentWeek = activeWeek === currentIsoWeek

  const platformsQuery = usePlatformsQuery()
  const releasesQuery = useReleasesQuery({
    week: activeWeek,
    platforms: [],
    type: mediaType,
  })
  const syncTmdbMutation = useSyncTmdbMutation()

  const fallbackDates = getIsoWeekRangeDates(activeWeek)
  const startDate = releasesQuery.data?.startDate ?? fallbackDates.startDate
  const endDate = releasesQuery.data?.endDate ?? fallbackDates.endDate

  const searchFilteredReleases = useMemo(() => {
    const list = releasesQuery.data?.releases ?? []
    if (!searchQuery.trim()) {
      return list
    }
    return list.filter((item) => matchesSearch(item, searchQuery))
  }, [releasesQuery.data?.releases, searchQuery])

  const platformCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const item of searchFilteredReleases) {
      counts[item.platform.slug] = (counts[item.platform.slug] ?? 0) + 1
    }
    return counts
  }, [searchFilteredReleases])

  const visibleReleases = useMemo(() => {
    if (selectedPlatforms.length === 0) {
      return searchFilteredReleases
    }
    return searchFilteredReleases.filter((item) =>
      selectedPlatforms.includes(item.platform.slug),
    )
  }, [searchFilteredReleases, selectedPlatforms])

  const releaseCount = releasesQuery.data ? visibleReleases.length : undefined

  const handleShiftWeek = (delta: number) => {
    const nextWeek = shiftIsoWeek(activeWeek, delta)
    void navigate({
      search: (prev) => ({
        ...prev,
        week: nextWeek === currentIsoWeek ? undefined : nextWeek,
      }),
    })
  }

  const handleGoToCurrentWeek = () => {
    void navigate({
      search: (prev) => ({
        ...prev,
        week: undefined,
      }),
    })
  }

  const handleTogglePlatform = (slug: string) => {
    const next = selectedPlatforms.includes(slug)
      ? selectedPlatforms.filter((item) => item !== slug)
      : [...selectedPlatforms, slug]
    void navigate({
      search: (prev) => ({
        ...prev,
        platform: next.length > 0 ? next : undefined,
      }),
    })
  }

  const handleClearPlatforms = () => {
    void navigate({
      search: (prev) => ({
        ...prev,
        platform: undefined,
      }),
    })
  }

  const handleMediaTypeChange = (nextType: MediaTypeFilter) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        type: nextType === 'all' ? undefined : nextType,
      }),
    })
  }

  const handleViewModeChange = (nextView: HomeViewMode) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        view: nextView === 'schedule' ? undefined : nextView,
      }),
    })
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setIsSearchOpen(false)
    void navigate({
      search: (prev) => ({
        ...prev,
        platform: undefined,
        type: undefined,
      }),
    })
  }

  const handleToggleSearch = () => {
    if (isSearchOpen) {
      setSearchQuery('')
      setIsSearchOpen(false)
    } else {
      setIsSearchOpen(true)
    }
  }

  const hasActiveFilters =
    selectedPlatforms.length > 0 ||
    mediaType !== 'all' ||
    searchQuery.trim().length > 0

  return (
    <Layout contentWidth={1120} padding={4} height="auto">
      <VStack gap={4}>
        <Card padding={3} elevation="low">
          <VStack gap={2}>
            {isMobile ? (
              <VStack gap={2}>
                <HStack gap={1.5} vAlign="center" hAlign="between" wrap="nowrap">
                  <HStack gap={1} vAlign="center" wrap="nowrap">
                    <IconButton
                      label="Settimana precedente"
                      icon={<Icon icon="chevronLeft" />}
                      variant="ghost"
                      size="sm"
                      tooltip="Settimana precedente"
                      onClick={() => handleShiftWeek(-1)}
                    />
                    <Heading level={4}>
                      {formatWeekRangeLabel(startDate, endDate)}
                    </Heading>
                    <IconButton
                      label="Settimana successiva"
                      icon={<Icon icon="chevronRight" />}
                      variant="ghost"
                      size="sm"
                      tooltip="Settimana successiva"
                      onClick={() => handleShiftWeek(1)}
                    />
                    {!isCurrentWeek && (
                      <Button
                        label="Oggi"
                        variant="secondary"
                        size="sm"
                        onClick={handleGoToCurrentWeek}
                      />
                    )}
                  </HStack>

                  <HStack gap={1} vAlign="center" wrap="nowrap">
                    <IconButton
                      label={isSearchOpen ? 'Chiudi ricerca' : 'Cerca'}
                      icon={<Icon icon={isSearchOpen ? 'close' : 'search'} />}
                      variant={isSearchOpen || searchQuery ? 'primary' : 'ghost'}
                      size="sm"
                      tooltip="Cerca titolo, regista o cast"
                      onClick={handleToggleSearch}
                    />
                    <IconButton
                      label="Aggiorna TMDB (IT)"
                      icon={<Icon icon={RefreshIcon} />}
                      variant="ghost"
                      size="sm"
                      isLoading={syncTmdbMutation.isPending}
                      tooltip="Aggiorna catalogo italiano da TMDB"
                      onClick={() => syncTmdbMutation.mutate(activeWeek)}
                    />
                  </HStack>
                </HStack>

                <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
                  <SegmentedControl
                    label="Modalità di visualizzazione"
                    value={viewMode}
                    onChange={(value) => handleViewModeChange(value as HomeViewMode)}
                    size="sm"
                  >
                    <SegmentedControlItem value="schedule" label="Per giorno" />
                    <SegmentedControlItem value="actors" label="Attori famosi" />
                  </SegmentedControl>
                  {releaseCount !== undefined && (
                    <Text as="span" size="xsm" color="secondary">
                      {releaseCount} {releaseCount === 1 ? 'uscita' : 'uscite'}
                    </Text>
                  )}
                </HStack>
              </VStack>
            ) : (
              <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
                <HStack gap={1.5} vAlign="center">
                  <IconButton
                    label="Settimana precedente"
                    icon={<Icon icon="chevronLeft" />}
                    variant="ghost"
                    size="sm"
                    tooltip="Settimana precedente"
                    onClick={() => handleShiftWeek(-1)}
                  />
                  <Heading level={2}>
                    {formatWeekRangeLabel(startDate, endDate)}
                  </Heading>
                  <IconButton
                    label="Settimana successiva"
                    icon={<Icon icon="chevronRight" />}
                    variant="ghost"
                    size="sm"
                    tooltip="Settimana successiva"
                    onClick={() => handleShiftWeek(1)}
                  />
                  {!isCurrentWeek && (
                    <Button
                      label="Oggi"
                      variant="secondary"
                      size="sm"
                      onClick={handleGoToCurrentWeek}
                    />
                  )}
                </HStack>

                <HStack gap={1.5} vAlign="center">
                  <SegmentedControl
                    label="Modalità di visualizzazione"
                    value={viewMode}
                    onChange={(value) => handleViewModeChange(value as HomeViewMode)}
                    size="sm"
                  >
                    <SegmentedControlItem value="schedule" label="Per giorno" />
                    <SegmentedControlItem value="actors" label="Attori famosi" />
                  </SegmentedControl>
                  {releaseCount !== undefined && (
                    <Text as="span" size="xsm" color="secondary">
                      {releaseCount} {releaseCount === 1 ? 'uscita' : 'uscite'}
                    </Text>
                  )}
                  <IconButton
                    label={isSearchOpen ? 'Chiudi ricerca' : 'Cerca'}
                    icon={<Icon icon={isSearchOpen ? 'close' : 'search'} />}
                    variant={isSearchOpen || searchQuery ? 'primary' : 'ghost'}
                    size="sm"
                    tooltip="Cerca titolo, regista o cast"
                    onClick={handleToggleSearch}
                  />
                  <IconButton
                    label="Aggiorna TMDB (IT)"
                    icon={<Icon icon={RefreshIcon} />}
                    variant="ghost"
                    size="sm"
                    isLoading={syncTmdbMutation.isPending}
                    tooltip="Aggiorna catalogo italiano da TMDB"
                    onClick={() => syncTmdbMutation.mutate(activeWeek)}
                  />
                </HStack>
              </HStack>
            )}

            <Divider />

            <PlatformFilterBar
              platforms={platformsQuery.data?.platforms ?? []}
              selectedPlatforms={selectedPlatforms}
              onTogglePlatform={handleTogglePlatform}
              onClearPlatforms={handleClearPlatforms}
              mediaType={mediaType}
              onMediaTypeChange={handleMediaTypeChange}
              isSearchOpen={isSearchOpen}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              platformCounts={platformCounts}
              totalCount={searchFilteredReleases.length}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />
          </VStack>
        </Card>

        {syncTmdbMutation.isError && (
          <Banner
            status="warning"
            title="Sincronizzazione TMDB non disponibile"
            description={
              syncTmdbMutation.error instanceof Error
                ? syncTmdbMutation.error.message
                : 'Errore durante la sincronizzazione con TMDB.'
            }
            endContent={
              <Button
                label="Chiudi"
                variant="secondary"
                size="sm"
                onClick={() => syncTmdbMutation.reset()}
              />
            }
          />
        )}

        {syncTmdbMutation.isSuccess && (
          <Banner
            status="success"
            title="Catalogo italiano aggiornato da TMDB"
            description={`Sincronizzati ${syncTmdbMutation.data.syncedTitles} titoli e ${syncTmdbMutation.data.syncedReleases} nuove uscite per la settimana ${syncTmdbMutation.data.week} (${syncTmdbMutation.data.region}).`}
            endContent={
              <Button
                label="Chiudi"
                variant="secondary"
                size="sm"
                onClick={() => syncTmdbMutation.reset()}
              />
            }
          />
        )}

        {viewMode === 'actors' ? (
          <WeeklyActorsView
            releases={visibleReleases}
            isLoading={releasesQuery.isLoading}
            isError={releasesQuery.isError}
            errorMessage={
              releasesQuery.error instanceof Error
                ? releasesQuery.error.message
                : undefined
            }
            onRetry={() => {
              void releasesQuery.refetch()
            }}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onSelectRelease={setSelectedRelease}
          />
        ) : (
          <ReleaseSchedule
            releases={visibleReleases}
            isLoading={releasesQuery.isLoading}
            isError={releasesQuery.isError}
            errorMessage={
              releasesQuery.error instanceof Error
                ? releasesQuery.error.message
                : undefined
            }
            onRetry={() => {
              void releasesQuery.refetch()
            }}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onSelectRelease={setSelectedRelease}
          />
        )}
      </VStack>

      <ReleaseDetailDrawer
        release={selectedRelease}
        onClose={() => setSelectedRelease(null)}
      />
    </Layout>
  )
}
