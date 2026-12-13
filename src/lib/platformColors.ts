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
  cinema: 'orange',
}

export function getPlatformTokenColor(slug: string): TokenColor {
  return PLATFORM_TOKEN_COLORS[slug] ?? 'default'
}
