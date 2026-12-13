export interface IsoWeekRange {
  week: string;
  startDate: string;
  endDate: string;
}

const ISO_WEEK_REGEX = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/;

function formatUtcDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentIsoWeek(date: Date = new Date()): string {
  const utc = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  // Shift to nearest Thursday: current date + 4 - ISO day of week (Monday=1..Sunday=7)
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const isoYear = utc.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNum = Math.ceil(
    ((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7,
  );
  return `${isoYear}-W${String(weekNum).padStart(2, '0')}`;
}

/**
 * Parses an ISO 8601 week string (`YYYY-Www`) into its Monday–Sunday UTC date range.
 * Defaults to the current ISO week when `weekParam` is omitted or empty.
 * Returns `null` if `weekParam` is malformed or invalid for that year (e.g. W53 in a 52-week year).
 */
export function getIsoWeekRange(weekParam?: string | null): IsoWeekRange | null {
  const targetWeek = weekParam?.trim() || getCurrentIsoWeek();
  const match = ISO_WEEK_REGEX.exec(targetWeek);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const week = Number(match[2]);

  // Jan 4 is always in ISO week 1
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7; // Monday=1..Sunday=7

  // Monday of ISO week 1
  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));

  // Monday and Sunday of target week
  const monday = new Date(week1Monday);
  monday.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);

  // Verify round-trip so W53 in a 52-week year is rejected
  if (getCurrentIsoWeek(monday) !== targetWeek) {
    return null;
  }

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  return {
    week: targetWeek,
    startDate: formatUtcDate(monday),
    endDate: formatUtcDate(sunday),
  };
}
