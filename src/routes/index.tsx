import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Divider } from '@astryxdesign/core/Divider'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { Layout } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { VStack } from '@astryxdesign/core/VStack'
import { usePlatformsQuery, useReleasesQuery } from '@/api/releases'
import { PlatformFilterBar } from '@/components/PlatformFilterBar'
import { ReleaseDetailDrawer } from '@/components/ReleaseDetailDrawer'
import { ReleaseSchedule } from '@/components/ReleaseSchedule'
import {
  formatWeekRangeLabel,
  getCurrentIsoWeek,
  getIsoWeekRangeDates,
  isValidIsoWeek,
  shiftIsoWeek,
} from '@/lib/week'
import type { MediaTypeFilter, ReleaseItem } from '@/types/releases'

export interface HomeSearchParams {
  week?: string
  platform?: string[]
  type?: MediaTypeFilter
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

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearchParams => {
    const rawWeek = typeof search.week === 'string' ? search.week.trim() : ''
    const week = rawWeek && isValidIsoWeek(rawWeek) ? rawWeek : undefined
    const platform = normalizePlatformSearch(search.platform)
    const type = normalizeTypeSearch(search.type)
    return { week, platform, type }
  },
  component: HomePage,
})

function HomePage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const [selectedRelease, setSelectedRelease] = useState<ReleaseItem | null>(
    null,
  )

  const currentIsoWeek = getCurrentIsoWeek()
  const activeWeek = search.week ?? currentIsoWeek
  const selectedPlatforms = search.platform ?? []
  const mediaType: MediaTypeFilter = search.type ?? 'all'
  const isCurrentWeek = activeWeek === currentIsoWeek

  const platformsQuery = usePlatformsQuery()
  const releasesQuery = useReleasesQuery({
    week: activeWeek,
    platforms: selectedPlatforms,
    type: mediaType,
  })

  const fallbackDates = getIsoWeekRangeDates(activeWeek)
  const startDate = releasesQuery.data?.startDate ?? fallbackDates.startDate
  const endDate = releasesQuery.data?.endDate ?? fallbackDates.endDate
  const releaseCount = releasesQuery.data?.releases.length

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

  const handleResetFilters = () => {
    void navigate({
      search: (prev) => ({
        ...prev,
        platform: undefined,
        type: undefined,
      }),
    })
  }

  const hasActiveFilters =
    selectedPlatforms.length > 0 || mediaType !== 'all'

  return (
    <Layout contentWidth={1120} padding={6} height="auto">
      <VStack gap={6}>
        <Card padding={4} elevation="low">
          <VStack gap={4}>
            <HStack gap={3} wrap="wrap" vAlign="center" hAlign="between">
              <VStack gap={1}>
                <HStack gap={2} vAlign="center" wrap="wrap">
                  <Heading level={1}>
                    {formatWeekRangeLabel(startDate, endDate)}
                  </Heading>
                  <Token label={activeWeek} size="sm" color="default" />
                </HStack>
                <Text as="span" size="sm" color="secondary">
                  {releaseCount !== undefined
                    ? `${releaseCount} ${releaseCount === 1 ? 'uscita in programma' : 'uscite in programma'}`
                    : 'Caricamento calendario settimanale...'}
                </Text>
              </VStack>

              <HStack gap={2} vAlign="center">
                <Button
                  label="Precedente"
                  icon={<Icon icon="chevronLeft" size="sm" />}
                  variant="secondary"
                  size="sm"
                  onClick={() => handleShiftWeek(-1)}
                />
                {!isCurrentWeek && (
                  <Button
                    label="Questa settimana"
                    variant="ghost"
                    size="sm"
                    onClick={handleGoToCurrentWeek}
                  />
                )}
                <Button
                  label="Successiva"
                  endContent={<Icon icon="chevronRight" size="sm" />}
                  variant="secondary"
                  size="sm"
                  onClick={() => handleShiftWeek(1)}
                />
              </HStack>
            </HStack>

            <Divider />

            <PlatformFilterBar
              platforms={platformsQuery.data?.platforms ?? []}
              selectedPlatforms={selectedPlatforms}
              onTogglePlatform={handleTogglePlatform}
              onClearPlatforms={handleClearPlatforms}
              mediaType={mediaType}
              onMediaTypeChange={handleMediaTypeChange}
            />
          </VStack>
        </Card>

        <ReleaseSchedule
          releases={releasesQuery.data?.releases ?? []}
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
      </VStack>

      <ReleaseDetailDrawer
        release={selectedRelease}
        onClose={() => setSelectedRelease(null)}
      />
    </Layout>
  )
}
