import { useMemo } from 'react'
import { Avatar } from '@astryxdesign/core/Avatar'
import { Badge } from '@astryxdesign/core/Badge'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Divider } from '@astryxdesign/core/Divider'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { List, ListItem } from '@astryxdesign/core/List'
import { Section } from '@astryxdesign/core/Section'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { VStack } from '@astryxdesign/core/VStack'
import { aggregateWeeklyActors } from '@/lib/actors'
import { getPlatformTokenColor } from '@/lib/platformColors'
import { formatDayHeader } from '@/lib/week'
import type { ReleaseItem } from '@/types/releases'

interface WeeklyActorsViewProps {
  releases: ReleaseItem[]
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  onRetry: () => void
  hasActiveFilters: boolean
  onResetFilters: () => void
  onSelectRelease?: (release: ReleaseItem) => void
}

function formatAppearanceDescription(
  character: string | null,
  release: ReleaseItem,
): string {
  const parts: string[] = []
  if (character) {
    parts.push(`come ${character}`)
  }
  parts.push(release.title.mediaType === 'movie' ? 'Film' : 'Serie TV')
  parts.push(formatDayHeader(release.releaseDate))
  return parts.join(' · ')
}

export function WeeklyActorsView({
  releases,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  hasActiveFilters,
  onResetFilters,
  onSelectRelease,
}: WeeklyActorsViewProps) {
  const actors = useMemo(() => aggregateWeeklyActors(releases), [releases])

  if (isLoading) {
    return (
      <VStack gap={4}>
        <Skeleton height={28} width={260} index={0} />
        <Grid columns={{ minWidth: 280, max: 380 }} gap={4}>
          <Skeleton height={180} index={1} />
          <Skeleton height={180} index={2} />
          <Skeleton height={180} index={3} />
          <Skeleton height={180} index={4} />
          <Skeleton height={180} index={5} />
          <Skeleton height={180} index={6} />
        </Grid>
      </VStack>
    )
  }

  if (isError) {
    return (
      <Banner
        status="error"
        title="Impossibile caricare gli attori della settimana"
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

  if (actors.length === 0) {
    return (
      <Section variant="section" padding={6}>
        <EmptyState
          title="Nessun attore disponibile per questa settimana"
          description={
            hasActiveFilters
              ? 'Prova a rimuovere i filtri attivi o cambia settimana per vedere il cast delle uscite.'
              : 'Non ci sono informazioni sul cast per le uscite di questa settimana.'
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

  return (
    <VStack gap={4}>
      <HStack gap={2} vAlign="center" hAlign="between">
        <VStack gap={0.5}>
          <Heading level={3}>Attori più famosi della settimana</Heading>
          <Text size="sm" color="secondary">
            Ordinati per popolarità · clicca su un titolo per vedere i dettagli
          </Text>
        </VStack>
        <Badge label={String(actors.length)} variant="blue" />
      </HStack>

      <Grid columns={{ minWidth: 280, max: 420 }} gap={4}>
        {actors.map((actor, index) => {
          const titleCount = actor.appearances.length
          return (
            <Card key={actor.key} padding={4} elevation="low">
              <VStack gap={3}>
                <HStack gap={3} vAlign="center" hAlign="between">
                  <HStack gap={3} vAlign="center">
                    <Avatar
                      src={actor.profileUrl ?? undefined}
                      name={actor.name}
                      size="lg"
                      tooltip={false}
                    />
                    <VStack gap={0.5}>
                      <Heading level={4}>{actor.name}</Heading>
                      <Text size="xsm" color="secondary">
                        #{index + 1} · {titleCount}{' '}
                        {titleCount === 1 ? 'titolo' : 'titoli'}
                      </Text>
                    </VStack>
                  </HStack>
                </HStack>

                <Divider />

                <List density="compact" hasDividers edge="flush">
                  {actor.appearances.map((appearance) => (
                    <ListItem
                      key={`${actor.key}-${appearance.release.id}`}
                      label={appearance.release.title.title}
                      description={formatAppearanceDescription(
                        appearance.character,
                        appearance.release,
                      )}
                      endContent={
                        <Token
                          label={appearance.release.platform.name}
                          size="sm"
                          color={getPlatformTokenColor(
                            appearance.release.platform.slug,
                          )}
                        />
                      }
                      onClick={() => onSelectRelease?.(appearance.release)}
                    />
                  ))}
                </List>
              </VStack>
            </Card>
          )
        })}
      </Grid>
    </VStack>
  )
}
