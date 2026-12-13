import { useEffect, useState } from 'react'
import { AspectRatio } from '@astryxdesign/core/AspectRatio'
import { HStack } from '@astryxdesign/core/HStack'
import { Overlay } from '@astryxdesign/core/Overlay'
import { Token } from '@astryxdesign/core/Token'
import { getPlatformTokenColor } from '@/lib/platformColors'
import type { MediaType } from '@/types/releases'

const FALLBACK_POSTERS = [
  '/posters/midnight-signal.svg',
  '/posters/winter-in-turin.svg',
  '/posters/orbital-nine.svg',
  '/posters/glass-orchestra.svg',
  '/posters/starlight-express.svg',
  '/posters/district-14.svg',
  '/posters/echoes-of-pompeii.svg',
  '/posters/solaris-harbor.svg',
  '/posters/cafe-lumiere.svg',
  '/posters/cartographers-debt.svg',
] as const

function pickFallbackPoster(title: string): string {
  let hash = 0
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0
  }
  return FALLBACK_POSTERS[hash % FALLBACK_POSTERS.length]
}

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
  const [hasImageError, setHasImageError] = useState(false)

  useEffect(() => {
    setHasImageError(false)
  }, [posterUrl])

  const mediaLabel = mediaType === 'movie' ? 'Film' : 'Serie TV'
  const resolvedSrc =
    posterUrl && !hasImageError ? posterUrl : pickFallbackPoster(title)

  const mediaSurface = (
    <AspectRatio ratio={ratio} fit="cover">
      <img
        src={resolvedSrc}
        alt={title}
        loading="lazy"
        onError={() => {
          if (!hasImageError) {
            setHasImageError(true)
          }
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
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
