import { Badge } from '@astryxdesign/core/Badge'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { ClickableCard } from '@astryxdesign/core/ClickableCard'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { Section } from '@astryxdesign/core/Section'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { PosterArtwork } from '@/components/PosterArtwork'
import { formatDayHeader } from '@/lib/week'
import type { ReleaseItem } from '@/types/releases'

interface ReleaseScheduleProps {
  releases: ReleaseItem[]
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  onRetry: () => void
  hasActiveFilters: boolean
  onResetFilters: () => void
  onSelectRelease?: (release: ReleaseItem) => void
}

function groupReleasesByDate(releases: ReleaseItem[]): Array<{
  date: string
  items: ReleaseItem[]
}> {
  const groups = new Map<string, ReleaseItem[]>()
  for (const release of releases) {
    const existing = groups.get(release.releaseDate)
    if (existing) {
      existing.push(release)
    } else {
      groups.set(release.releaseDate, [release])
    }
  }
  return Array.from(groups.entries()).map(([date, items]) => ({
    date,
    items,
  }))
}

function formatSeriesSubtitle(release: ReleaseItem): string | null {
  const parts: string[] = []
  if (release.seasonNumber !== null) {
    parts.push(`Stagione ${release.seasonNumber}`)
  }
  if (release.episodeInfo) {
    parts.push(release.episodeInfo)
  }
  return parts.length > 0 ? parts.join(' · ') : null
}

function formatCardMeta(release: ReleaseItem): string {
  const parts: string[] = []
  if (release.title.voteAverage !== null) {
    parts.push(`★ ${release.title.voteAverage.toFixed(1)}`)
  }
  if (release.title.releaseYear !== null) {
    parts.push(String(release.title.releaseYear))
  }
  if (release.title.runtimeMinutes !== null) {
    parts.push(`${release.title.runtimeMinutes} min`)
  }
  if (release.title.genres.length > 0) {
    parts.push(release.title.genres.slice(0, 2).join(' · '))
  }
  return parts.join(' · ')
}

function formatCardCredits(release: ReleaseItem): string | null {
  const parts: string[] = []
  if (release.title.director) {
    parts.push(release.title.director)
  }
  if (release.title.cast.length > 0) {
    parts.push(
      release.title.cast
        .slice(0, 2)
        .map((member) => member.name)
        .join(', '),
    )
  }
  return parts.length > 0 ? parts.join(' — ') : null
}

export function ReleaseSchedule({
  releases,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  hasActiveFilters,
  onResetFilters,
  onSelectRelease,
}: ReleaseScheduleProps) {
  if (isLoading) {
    return (
      <VStack gap={4}>
        <Skeleton height={28} width={220} index={0} />
        <Grid columns={{ minWidth: 190, max: 250 }} gap={4}>
          <Skeleton height={340} index={1} />
          <Skeleton height={340} index={2} />
          <Skeleton height={340} index={3} />
          <Skeleton height={340} index={4} />
        </Grid>
      </VStack>
    )
  }

  if (isError) {
    return (
      <Banner
        status="error"
        title="Impossibile caricare le uscite"
        description={errorMessage ?? 'Riprova tra qualche istante.'}
        endContent={
          <Button
            label="Riprova"
            variant="secondary"
            size="sm"
            onClick={onRetry}
          />
        }
      />
    )
  }

  if (releases.length === 0) {
    return (
      <Section variant="section" padding={6}>
        <EmptyState
          title="Nessuna uscita per questa settimana"
          description={
            hasActiveFilters
              ? 'Prova a rimuovere i filtri di piattaforma o formato, oppure cambia settimana.'
              : 'Non ci sono ancora uscite programmate per questa settimana.'
          }
          actions={
            hasActiveFilters ? (
              <Button
                label="Azzera filtri"
                variant="secondary"
                onClick={onResetFilters}
              />
            ) : undefined
          }
        />
      </Section>
    )
  }

  const dayGroups = groupReleasesByDate(releases)

  return (
    <VStack gap={8}>
      {dayGroups.map((group) => (
        <VStack key={group.date} as="section" gap={3}>
          <HStack gap={2} vAlign="center">
            <Icon icon="calendar" size="sm" color="accent" />
            <Heading level={2}>{formatDayHeader(group.date)}</Heading>
            <Badge label={String(group.items.length)} variant="neutral" />
          </HStack>

          <Grid columns={{ minWidth: 195, max: 255 }} gap={4}>
            {group.items.map((release) => {
              const seriesSubtitle = formatSeriesSubtitle(release)
              const meta = formatCardMeta(release)
              const credits = formatCardCredits(release)
              const synopsisPreview =
                release.title.synopsis || release.title.extendedSynopsis

              return (
                <ClickableCard
                  key={release.id}
                  padding={0}
                  elevation="low"
                  label={`${release.title.title} su ${release.platform.name}`}
                  onClick={() => onSelectRelease?.(release)}
                >
                  <VStack gap={0}>
                    <PosterArtwork
                      title={release.title.title}
                      posterUrl={release.title.posterUrl}
                      mediaType={release.title.mediaType}
                      platformName={release.platform.name}
                      platformSlug={release.platform.slug}
                    />

                    <Section variant="transparent" padding={3}>
                      <VStack gap={1.5}>
                        <Heading level={3} maxLines={1}>
                          {release.title.title}
                        </Heading>

                        {seriesSubtitle && (
                          <Text
                            as="span"
                            size="xsm"
                            weight="semibold"
                            color="accent"
                            maxLines={1}
                          >
                            {seriesSubtitle}
                          </Text>
                        )}

                        {meta && (
                          <Text
                            as="span"
                            size="xsm"
                            weight="medium"
                            color="secondary"
                            maxLines={1}
                          >
                            {meta}
                          </Text>
                        )}

                        {synopsisPreview && (
                          <Text
                            as="p"
                            size="xsm"
                            color="secondary"
                            maxLines={2}
                          >
                            {synopsisPreview}
                          </Text>
                        )}

                        {credits && (
                          <Text
                            as="span"
                            size="xsm"
                            color="disabled"
                            maxLines={1}
                          >
                            {credits}
                          </Text>
                        )}
                      </VStack>
                    </Section>
                  </VStack>
                </ClickableCard>
              )
            })}
          </Grid>
        </VStack>
      ))}
    </VStack>
  )
}
