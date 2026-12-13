import { HStack } from '@astryxdesign/core/HStack'
import { VStack } from '@astryxdesign/core/VStack'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl'
import { Token } from '@astryxdesign/core/Token'
import { Text } from '@astryxdesign/core/Text'
import { getPlatformTokenColor } from '@/lib/platformColors'
import type { MediaTypeFilter, Platform } from '@/types/releases'

interface PlatformFilterBarProps {
  platforms: Platform[]
  selectedPlatforms: string[]
  onTogglePlatform: (slug: string) => void
  onClearPlatforms: () => void
  mediaType: MediaTypeFilter
  onMediaTypeChange: (type: MediaTypeFilter) => void
}

export function PlatformFilterBar({
  platforms,
  selectedPlatforms,
  onTogglePlatform,
  onClearPlatforms,
  mediaType,
  onMediaTypeChange,
}: PlatformFilterBarProps) {
  const isAllPlatforms = selectedPlatforms.length === 0

  return (
    <VStack gap={3}>
      <HStack gap={3} wrap="wrap" vAlign="center" hAlign="between">
        <SegmentedControl
          label="Filter by media type"
          value={mediaType}
          onChange={(value) => onMediaTypeChange(value as MediaTypeFilter)}
          size="sm"
        >
          <SegmentedControlItem value="all" label="All" />
          <SegmentedControlItem value="movie" label="Movies" />
          <SegmentedControlItem value="series" label="TV Series" />
        </SegmentedControl>

        <Text as="span" size="sm" color="secondary">
          {isAllPlatforms
            ? 'All platforms'
            : `${selectedPlatforms.length} selected`}
        </Text>
      </HStack>

      <HStack gap={1.5} wrap="wrap" vAlign="center">
        <Token
          label="All Platforms"
          color={isAllPlatforms ? 'blue' : 'default'}
          onClick={onClearPlatforms}
        />
        {platforms.map((platform) => {
          const isSelected = selectedPlatforms.includes(platform.slug)
          return (
            <Token
              key={platform.id}
              label={platform.name}
              color={isSelected ? getPlatformTokenColor(platform.slug) : 'default'}
              onClick={() => onTogglePlatform(platform.slug)}
              onRemove={
                isSelected ? () => onTogglePlatform(platform.slug) : undefined
              }
            />
          )
        })}
      </HStack>
    </VStack>
  )
}
