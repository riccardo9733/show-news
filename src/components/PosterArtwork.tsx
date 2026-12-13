import { AspectRatio } from '@astryxdesign/core/AspectRatio'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { Overlay } from '@astryxdesign/core/Overlay'
import { Section } from '@astryxdesign/core/Section'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { VStack } from '@astryxdesign/core/VStack'
import { FilmIcon, TvIcon } from '@/components/MediaIcons'
import { getPlatformTokenColor } from '@/lib/platformColors'
import type { MediaType } from '@/types/releases'

interface PosterArtworkProps {
  title: string
  posterUrl: string | null
  mediaType: MediaType
  platformName: string
  platformSlug: string
  ratio?: number
  showOverlay?: boolean
}

export function PosterArtwork({
  title,
  posterUrl,
  mediaType,
  platformName,
  platformSlug,
  ratio = 2 / 3,
  showOverlay = true,
}: PosterArtworkProps) {
  const mediaLabel = mediaType === 'movie' ? 'Film' : 'Serie TV'

  const mediaSurface = (
    <AspectRatio ratio={ratio} fit="cover">
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <Section
          variant="muted"
          width="100%"
          height="100%"
          padding={4}
        >
          <VStack
            gap={2}
            height="100%"
            vAlign="center"
            hAlign="center"
          >
            <Icon
              icon={mediaType === 'movie' ? FilmIcon : TvIcon}
              size="lg"
              color="secondary"
            />
            <Text
              as="span"
              size="sm"
              weight="semibold"
              color="secondary"
              justify="center"
              maxLines={2}
            >
              {title}
            </Text>
          </VStack>
        </Section>
      )}
    </AspectRatio>
  )

  if (!showOverlay) {
    return mediaSurface
  }

  return (
    <Overlay
      position="bottom"
      align="start"
      scrim="dark"
      content={
        <HStack gap={1.5} wrap="wrap" vAlign="center">
          <Token
            label={platformName}
            size="sm"
            color={getPlatformTokenColor(platformSlug)}
          />
          <Token label={mediaLabel} size="sm" color="default" />
        </HStack>
      }
    >
      {mediaSurface}
    </Overlay>
  )
}
