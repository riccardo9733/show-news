import { Card } from '@astryxdesign/core/Card'
import { Divider } from '@astryxdesign/core/Divider'
import { Drawer, DrawerHeader } from '@astryxdesign/core/Drawer'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Layout, LayoutContent } from '@astryxdesign/core/Layout'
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

  const seriesMeta = release ? formatSeriesMeta(release) : null

  return (
    <Drawer
      isOpen={release !== null}
      onOpenChange={handleOpenChange}
      label={release ? release.title.title : 'Title details'}
      width={440}
    >
      {release && (
        <Layout
          header={
            <DrawerHeader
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

                <VStack gap={2}>
                  <HStack gap={2} hAlign="between" vAlign="center">
                    <Text as="span" size="sm" color="secondary">
                      Data di uscita
                    </Text>
                    <Text as="span" size="sm">
                      {formatDayHeader(release.releaseDate)} ({release.region})
                    </Text>
                  </HStack>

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
                    {release.title.synopsis || 'Nessuna sinossi disponibile.'}
                  </Text>
                </VStack>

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
              </VStack>
            </LayoutContent>
          }
        />
      )}
    </Drawer>
  )
}
