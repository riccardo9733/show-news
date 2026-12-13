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
          label="Filtra per formato"
          value={mediaType}
          onChange={(value) => onMediaTypeChange(value as MediaTypeFilter)}
          size="sm"
        >
          <SegmentedControlItem value="all" label="Tutti" />
          <SegmentedControlItem value="movie" label="Film" />
          <SegmentedControlItem value="series" label="Serie TV" />
        </SegmentedControl>

        <Text as="span" size="sm" color="secondary">
          {isAllPlatforms
            ? 'Tutte le piattaforme'
            : `${selectedPlatforms.length} ${selectedPlatforms.length === 1 ? 'selezionata' : 'selezionate'}`}
        </Text>
      </HStack>

      <HStack gap={1.5} wrap="wrap" vAlign="center">
        <Token
          label="Tutte le piattaforme"
          color={isAllPlatforms ? 'red' : 'default'}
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
