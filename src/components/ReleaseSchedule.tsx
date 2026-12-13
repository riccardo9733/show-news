import { Avatar } from '@astryxdesign/core/Avatar'
import { Badge } from '@astryxdesign/core/Badge'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { List, ListItem } from '@astryxdesign/core/List'
import { Section } from '@astryxdesign/core/Section'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { VStack } from '@astryxdesign/core/VStack'
import { getPlatformTokenColor } from '@/lib/platformColors'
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

function formatReleaseLabel(release: ReleaseItem): string {
  const parts: string[] = [release.title.title]
  if (release.seasonNumber !== null) {
    parts.push(`Season ${release.seasonNumber}`)
  }
  if (release.episodeInfo) {
    parts.push(release.episodeInfo)
  }
  return parts.join(' · ')
}

function formatReleaseMeta(release: ReleaseItem): string {
  const mediaLabel =
    release.title.mediaType === 'movie' ? 'Movie' : 'TV Series'
  const genres =
    release.title.genres.length > 0 ? release.title.genres.join(', ') : null
  return [mediaLabel, genres, release.notes]
    .filter((part): part is string => Boolean(part))
    .join(' · ')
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
      <VStack gap={3}>
        <Skeleton height={24} width="35%" index={0} />
        <Skeleton height={72} index={1} />
        <Skeleton height={72} index={2} />
        <Skeleton height={72} index={3} />
      </VStack>
    )
  }

  if (isError) {
    return (
      <Banner
        status="error"
        title="Could not load releases"
        description={errorMessage ?? 'Please try again in a moment.'}
        endContent={
          <Button label="Retry" variant="secondary" size="sm" onClick={onRetry} />
        }
      />
    )
  }

  if (releases.length === 0) {
    return (
      <Section variant="section" padding={6}>
        <EmptyState
          title="No releases found for this week"
          description={
            hasActiveFilters
              ? 'Try clearing your platform or media type filters, or switch to another week.'
              : 'There are no scheduled releases for this week yet.'
          }
          actions={
            hasActiveFilters ? (
              <Button
                label="Reset filters"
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
    <VStack gap={5}>
      {dayGroups.map((group) => (
        <VStack key={group.date} as="section" gap={2}>
          <HStack gap={2} vAlign="center">
            <Heading level={2}>{formatDayHeader(group.date)}</Heading>
            <Badge label={String(group.items.length)} variant="neutral" />
          </HStack>

          <Section variant="section" padding={0}>
            <List hasDividers edge="padded">
              {group.items.map((release) => (
                <ListItem
                  key={release.id}
                  itemKey={release.id}
                  align="start"
                  startContent={
                    <Avatar
                      name={release.title.title}
                      src={release.title.posterUrl ?? undefined}
                      shape="rounded"
                      size="md"
                      tooltip={false}
                    />
                  }
                  label={formatReleaseLabel(release)}
                  description={
                    <VStack gap={0.5}>
                      <Text as="span" size="sm">
                        {formatReleaseMeta(release)}
                      </Text>
                      {release.title.synopsis && (
                        <Text as="span" size="sm" color="secondary">
                          {release.title.synopsis}
                        </Text>
                      )}
                    </VStack>
                  }
                  endContent={
                    <HStack gap={2} vAlign="center">
                      <Token
                        label={release.platform.name}
                        size="sm"
                        color={getPlatformTokenColor(release.platform.slug)}
                      />
                      <Icon icon="chevronRight" size="sm" color="tertiary" />
                    </HStack>
                  }
                  onClick={
                    onSelectRelease
                      ? () => onSelectRelease(release)
                      : undefined
                  }
                />
              ))}
            </List>
          </Section>
        </VStack>
      ))}
    </VStack>
  )
}
