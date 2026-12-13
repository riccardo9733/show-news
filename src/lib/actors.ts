import type { ReleaseItem } from '@/types/releases'

export interface ActorAppearance {
  release: ReleaseItem
  character: string | null
  billingOrder: number | null
}

export interface WeeklyActor {
  key: string
  tmdbId: number | null
  name: string
  profileUrl: string | null
  popularity: number | null
  appearances: ActorAppearance[]
}

function getActorKey(tmdbId: number | null | undefined, name: string): string {
  if (typeof tmdbId === 'number' && tmdbId > 0) {
    return `tmdb:${tmdbId}`
  }
  return `name:${name.trim().toLowerCase()}`
}

function computeFallbackScore(actor: WeeklyActor): number {
  let bestOrderScore = 0
  let bestVote = 0

  for (const app of actor.appearances) {
    const orderScore =
      app.billingOrder !== null ? Math.max(0, 10 - app.billingOrder) : 4
    if (orderScore > bestOrderScore) {
      bestOrderScore = orderScore
    }
    const vote = app.release.title.voteAverage ?? 0
    if (vote > bestVote) {
      bestVote = vote
    }
  }

  return bestOrderScore * 2 + bestVote + actor.appearances.length * 2
}

/**
 * Aggregates all cast members across the provided releases and sorts them
 * from most famous (highest TMDB popularity) to least famous.
 */
export function aggregateWeeklyActors(
  releases: ReleaseItem[],
): WeeklyActor[] {
  const actorMap = new Map<string, WeeklyActor>()

  for (const release of releases) {
    const seenInRelease = new Set<string>()

    for (let index = 0; index < release.title.cast.length; index += 1) {
      const member = release.title.cast[index]
      const trimmedName = member.name.trim()
      if (!trimmedName) {
        continue
      }

      const key = getActorKey(member.tmdbId, trimmedName)
      if (seenInRelease.has(key)) {
        continue
      }
      seenInRelease.add(key)

      const popularity =
        typeof member.popularity === 'number' && member.popularity > 0
          ? member.popularity
          : null
      const billingOrder =
        typeof member.order === 'number' ? member.order : index

      const existing = actorMap.get(key)
      if (existing) {
        if (!existing.profileUrl && member.profileUrl) {
          existing.profileUrl = member.profileUrl
        }
        if (
          popularity !== null &&
          (existing.popularity === null || popularity > existing.popularity)
        ) {
          existing.popularity = popularity
        }
        existing.appearances.push({
          release,
          character: member.character,
          billingOrder,
        })
      } else {
        actorMap.set(key, {
          key,
          tmdbId: member.tmdbId ?? null,
          name: trimmedName,
          profileUrl: member.profileUrl ?? null,
          popularity,
          appearances: [
            {
              release,
              character: member.character,
              billingOrder,
            },
          ],
        })
      }
    }
  }

  const actors = Array.from(actorMap.values())

  actors.sort((a, b) => {
    const aHasPop = a.popularity !== null
    const bHasPop = b.popularity !== null

    if (aHasPop && bHasPop) {
      const diff = (b.popularity as number) - (a.popularity as number)
      if (diff !== 0) {
        return diff
      }
    } else if (aHasPop !== bHasPop) {
      return aHasPop ? -1 : 1
    } else {
      const fallbackDiff = computeFallbackScore(b) - computeFallbackScore(a)
      if (fallbackDiff !== 0) {
        return fallbackDiff
      }
    }

    if (b.appearances.length !== a.appearances.length) {
      return b.appearances.length - a.appearances.length
    }

    return a.name.localeCompare(b.name, 'it')
  })

  return actors
}
