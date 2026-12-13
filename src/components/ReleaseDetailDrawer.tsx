import { AspectRatio } from '@astryxdesign/core/AspectRatio'
import { Avatar } from '@astryxdesign/core/Avatar'
import { Card } from '@astryxdesign/core/Card'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Divider } from '@astryxdesign/core/Divider'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Layout, LayoutContent } from '@astryxdesign/core/Layout'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { VStack } from '@astryxdesign/core/VStack'
import { PosterArtwork } from '@/components/PosterArtwork'
import { getPlatformTokenColor } from '@/lib/platformColors'
import { formatDayHeader } from '@/lib/week'
import type { ReleaseItem } from '@/types/releases'

interface ReleaseDetailDrawerProps {
  release: ReleaseItem | null
  onClose: () => void
}

function formatSeriesMeta(release: ReleaseItem): string | null {
  const parts: string[] = []
  if (release.seasonNumber !== null) {
    parts.push(`Stagione ${release.seasonNumber}`)
  }
  if (release.episodeInfo) {
    parts.push(release.episodeInfo)
  }
  return parts.length > 0 ? parts.join(' · ') : null
}

export function ReleaseDetailDrawer({
  release,
  onClose,
}: ReleaseDetailDrawerProps) {
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      onClose()
    }
  }

  const isMobile = useMediaQuery('(max-width: 640px)')
  const seriesMeta = release ? formatSeriesMeta(release) : null
  const fullSynopsis = release
    ? release.title.extendedSynopsis || release.title.synopsis
    : ''
  const showBackdrop =
    release?.title.backdropUrl &&
    release.title.backdropUrl !== release.title.posterUrl

  return (
    <Dialog
      isOpen={release !== null}
      onOpenChange={handleOpenChange}
      variant={isMobile ? 'fullscreen' : 'standard'}
      width={560}
      maxHeight="85dvh"
      padding={0}
    >
      {release && (
        <Layout
          header={
            <DialogHeader
              title={release.title.title}
              subtitle={
                release.title.mediaType === 'movie' ? 'Film' : 'Serie TV'
              }
              endContent={
                <Token
                  label={release.platform.name}
                  size="sm"
                  color={getPlatformTokenColor(release.platform.slug)}
                />
              }
              onOpenChange={handleOpenChange}
              hasDivider
            />
          }
          content={
            <LayoutContent padding={5}>
              <VStack gap={4}>
                {showBackdrop && release.title.backdropUrl ? (
                  <Card padding={0} elevation="med">
                    <AspectRatio ratio={16 / 9} fit="cover">
                      <img
                        src={release.title.backdropUrl}
                        alt={release.title.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </AspectRatio>
                  </Card>
                ) : (
                  <HStack hAlign="center">
                    <Card padding={0} width={200} elevation="med">
                      <PosterArtwork
                        title={release.title.title}
                        posterUrl={release.title.posterUrl}
                        mediaType={release.title.mediaType}
                        platformName={release.platform.name}
                        platformSlug={release.platform.slug}
                        showOverlay={false}
                      />
                    </Card>
                  </HStack>
                )}

                {(release.title.tagline ||
                  (release.title.originalTitle &&
                    release.title.originalTitle !== release.title.title)) && (
                  <VStack gap={1}>
                    {release.title.originalTitle &&
                      release.title.originalTitle !== release.title.title && (
                        <Text as="span" size="xsm" color="secondary">
                          Titolo originale: {release.title.originalTitle}
                        </Text>
                      )}
                    {release.title.tagline && (
                      <Text as="p" size="sm" weight="medium" color="accent">
                        “{release.title.tagline}”
                      </Text>
                    )}
                  </VStack>
                )}

                <VStack gap={2}>
                  <HStack gap={2} hAlign="between" vAlign="center">
                    <Text as="span" size="sm" color="secondary">
                      Data di uscita
                    </Text>
                    <Text as="span" size="sm">
                      {formatDayHeader(release.releaseDate)} ({release.region})
                    </Text>
                  </HStack>

                  {release.title.director && (
                    <HStack gap={2} hAlign="between" vAlign="center">
                      <Text as="span" size="sm" color="secondary">
                        {release.title.mediaType === 'movie'
                          ? 'Regia'
                          : 'Creato da'}
                      </Text>
                      <Text as="span" size="sm">
                        {release.title.director}
                      </Text>
                    </HStack>
                  )}

                  {release.title.runtimeMinutes !== null && (
                    <HStack gap={2} hAlign="between" vAlign="center">
                      <Text as="span" size="sm" color="secondary">
                        {release.title.mediaType === 'movie'
                          ? 'Durata'
                          : 'Durata episodio'}
                      </Text>
                      <Text as="span" size="sm">
                        {release.title.runtimeMinutes} min
                      </Text>
                    </HStack>
                  )}

                  {release.title.voteAverage !== null && (
                    <HStack gap={2} hAlign="between" vAlign="center">
                      <Text as="span" size="sm" color="secondary">
                        Valutazione
                      </Text>
                      <Text as="span" size="sm" weight="semibold">
                        ★ {release.title.voteAverage.toFixed(1)} / 10
                      </Text>
                    </HStack>
                  )}

                  {seriesMeta && (
                    <HStack gap={2} hAlign="between" vAlign="center">
                      <Text as="span" size="sm" color="secondary">
                        Stagione ed episodi
                      </Text>
                      <Text as="span" size="sm">
                        {seriesMeta}
                      </Text>
                    </HStack>
                  )}

                  {release.notes && (
                    <HStack gap={2} hAlign="between" vAlign="center">
                      <Text as="span" size="sm" color="secondary">
                        Note
                      </Text>
                      <Text as="span" size="sm">
                        {release.notes}
                      </Text>
                    </HStack>
                  )}
                </VStack>

                <Divider />

                <VStack gap={2}>
                  <Heading level={3}>Sinossi</Heading>
                  <Text as="p" color="secondary">
                    {fullSynopsis || 'Nessuna sinossi disponibile.'}
                  </Text>
                </VStack>

                {release.title.cast.length > 0 && (
                  <>
                    <Divider />
                    <VStack gap={2}>
                      <Heading level={3}>Cast principale</Heading>
                      <VStack gap={2}>
                        {release.title.cast.map((member) => (
                          <HStack
                            key={`${member.name}-${member.character ?? ''}`}
                            gap={2}
                            vAlign="center"
                          >
                            <Avatar
                              src={member.profileUrl ?? undefined}
                              name={member.name}
                              size="sm"
                            />
                            <VStack gap={0}>
                              <Text as="span" size="sm" weight="medium">
                                {member.name}
                              </Text>
                              {member.character && (
                                <Text as="span" size="xsm" color="secondary">
                                  {member.character}
                                </Text>
                              )}
                            </VStack>
                          </HStack>
                        ))}
                      </VStack>
                    </VStack>
                  </>
                )}

                {release.title.genres.length > 0 && (
                  <>
                    <Divider />
                    <VStack gap={2}>
                      <Heading level={3}>Generi</Heading>
                      <HStack gap={1.5} wrap="wrap">
                        {release.title.genres.map((genre) => (
                          <Token key={genre} label={genre} size="sm" />
                        ))}
                      </HStack>
                    </VStack>
                  </>
                )}

                {release.title.trailerUrl && (
                  <>
                    <Divider />
                    <HStack hAlign="start">
                      <Link
                        href={release.title.trailerUrl}
                        isExternalLink
                        target="_blank"
                        weight="semibold"
                      >
                        Guarda il trailer su YouTube
                      </Link>
                    </HStack>
                  </>
                )}
              </VStack>
            </LayoutContent>
          }
        />
      )}
    </Dialog>
  )
}
