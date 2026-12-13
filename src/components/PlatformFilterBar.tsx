import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { HStack } from '@astryxdesign/core/HStack'
import { ScrollableArea } from '@astryxdesign/core/ScrollableArea'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'
import { getPlatformBadgeVariant } from '@/lib/platformColors'
import type { MediaTypeFilter, Platform } from '@/types/releases'

interface PlatformFilterBarProps {
  platforms: Platform[]
  selectedPlatforms: string[]
  onTogglePlatform: (slug: string) => void
  onClearPlatforms: () => void
  mediaType: MediaTypeFilter
  onMediaTypeChange: (type: MediaTypeFilter) => void
  isSearchOpen: boolean
  searchQuery: string
  onSearchChange: (value: string) => void
  platformCounts: Record<string, number>
  totalCount: number
  hasActiveFilters: boolean
  onResetFilters: () => void
}

export function PlatformFilterBar({
  platforms,
  selectedPlatforms,
  onTogglePlatform,
  onClearPlatforms,
  mediaType,
  onMediaTypeChange,
  isSearchOpen,
  searchQuery,
  onSearchChange,
  platformCounts,
  totalCount,
  hasActiveFilters,
  onResetFilters,
}: PlatformFilterBarProps) {
  const isAllPlatforms = selectedPlatforms.length === 0

  return (
    <VStack gap={2}>
      {(isSearchOpen || searchQuery.length > 0) && (
        <TextInput
          type="search"
          label="Cerca uscite"
          isLabelHidden
          placeholder="Cerca titolo, regista, cast o genere..."
          value={searchQuery}
          onChange={onSearchChange}
          startIcon="search"
          hasClear
          hasAutoFocus
          size="sm"
          width="100%"
        />
      )}

      <ScrollableArea
        axis="inline"
        label="Filtri formato e piattaforme"
        width="100%"
      >
        <HStack gap={2} vAlign="center" wrap="nowrap">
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

          <Button
            label="Tutte"
            variant={isAllPlatforms ? 'primary' : 'secondary'}
            size="sm"
            endContent={
              <Badge
                label={String(totalCount)}
                variant={isAllPlatforms ? 'neutral' : 'blue'}
              />
            }
            onClick={onClearPlatforms}
          />

          {platforms.map((platform) => {
            const isSelected = selectedPlatforms.includes(platform.slug)
            const count = platformCounts[platform.slug] ?? 0
            return (
              <Button
                key={platform.id}
                label={platform.name}
                variant={isSelected ? 'primary' : 'secondary'}
                size="sm"
                endContent={
                  <Badge
                    label={String(count)}
                    variant={
                      isSelected
                        ? 'neutral'
                        : getPlatformBadgeVariant(platform.slug)
                    }
                  />
                }
                onClick={() => onTogglePlatform(platform.slug)}
              />
            )
          })}

          {hasActiveFilters && (
            <Button
              label="Azzera"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
            />
          )}
        </HStack>
      </ScrollableArea>
    </VStack>
  )
}
