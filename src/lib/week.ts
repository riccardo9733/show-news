const ISO_WEEK_REGEX = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/

function formatUtcDate(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getCurrentIsoWeek(date: Date = new Date()): string {
  const utc = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  )
  const dayNum = utc.getUTCDay() || 7
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum)
  const isoYear = utc.getUTCFullYear()
  const yearStart = new Date(Date.UTC(isoYear, 0, 1))
  const weekNum = Math.ceil(
    ((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7,
  )
  return `${isoYear}-W${String(weekNum).padStart(2, '0')}`
}

export function getIsoWeekMonday(weekStr: string): Date | null {
  const match = ISO_WEEK_REGEX.exec(weekStr.trim())
  if (!match) {
    return null
  }
  const year = Number(match[1])
  const week = Number(match[2])

  const jan4 = new Date(Date.UTC(year, 0, 4))
  const jan4Day = jan4.getUTCDay() || 7
  const week1Monday = new Date(jan4)
  week1Monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1))

  const monday = new Date(week1Monday)
  monday.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7)

  if (getCurrentIsoWeek(monday) !== weekStr.trim()) {
    return null
  }
  return monday
}

export function isValidIsoWeek(weekStr: string): boolean {
  return getIsoWeekMonday(weekStr) !== null
}

export function shiftIsoWeek(weekStr: string, deltaWeeks: number): string {
  const monday = getIsoWeekMonday(weekStr) ?? getIsoWeekMonday(getCurrentIsoWeek())!
  const shifted = new Date(monday)
  shifted.setUTCDate(monday.getUTCDate() + deltaWeeks * 7)
  return getCurrentIsoWeek(shifted)
}

export function getIsoWeekRangeDates(weekStr: string): {
  startDate: string
  endDate: string
} {
  const monday = getIsoWeekMonday(weekStr) ?? getIsoWeekMonday(getCurrentIsoWeek())!
  const sunday = new Date(monday)
  sunday.setUTCDate(monday.getUTCDate() + 6)
  return {
    startDate: formatUtcDate(monday),
    endDate: formatUtcDate(sunday),
  }
}

export function formatWeekRangeLabel(startDate: string, endDate: string): string {
  const start = new Date(`${startDate}T00:00:00Z`)
  const end = new Date(`${endDate}T00:00:00Z`)

  const startMonth = start.toLocaleDateString('it-IT', {
    month: 'short',
    timeZone: 'UTC',
  })
  const endMonth = end.toLocaleDateString('it-IT', {
    month: 'short',
    timeZone: 'UTC',
  })
  const startDay = start.getUTCDate()
  const endDay = end.getUTCDate()
  const startYear = start.getUTCFullYear()
  const endYear = end.getUTCFullYear()

  if (startYear !== endYear) {
    return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`
  }
  if (startMonth === endMonth) {
    return `${startDay}–${endDay} ${endMonth} ${endYear}`
  }
  return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${endYear}`
}

export function formatDayHeader(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00Z`)
  const formatted = date.toLocaleDateString('it-IT', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}
