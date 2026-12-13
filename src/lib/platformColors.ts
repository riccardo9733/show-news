export type TokenColor =
  | 'default'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'teal'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'gray'

const PLATFORM_TOKEN_COLORS: Record<string, TokenColor> = {
  netflix: 'red',
  prime: 'cyan',
  disney: 'blue',
  appletv: 'gray',
  paramount: 'purple',
  hbomax: 'purple',
  cinema: 'orange',
}

export type BadgeVariant =
  | 'neutral'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'teal'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'pink'

export function getPlatformTokenColor(slug: string): TokenColor {
  return PLATFORM_TOKEN_COLORS[slug] ?? 'default'
}

export function getPlatformBadgeVariant(slug: string): BadgeVariant {
  const color = PLATFORM_TOKEN_COLORS[slug]
  if (!color || color === 'default' || color === 'gray') {
    return 'neutral'
  }
  return color
}
