import type { PerformanceProfile } from './pointStats'

export type PerformanceSeriesEntry = { label: string; title: string; profile: PerformanceProfile }

// A coach can have anywhere from one match to a hundred+ on record for a
// player -- plotting every single one would make the axis unreadable, so
// past this many matches, nearby matches are grouped into this many
// evenly-sized buckets (each bucket's value averaged) instead. The scale
// adapts on its own; nothing here needs configuring per player.
const MAX_POINTS_ON_AXIS = 12

function average(slice: PerformanceProfile[], key: keyof PerformanceProfile) {
  return Math.round(slice.reduce((sum, p) => sum + p[key], 0) / slice.length)
}

// Buckets a chronological per-match performance series (oldest -> newest)
// down to at most MAX_POINTS_ON_AXIS points. Shared by every Performance
// Evolution chart -- single-player and comparison -- so the bucketing
// behaves identically everywhere instead of two copies drifting apart.
export function bucketPerformanceSeries(points: PerformanceProfile[]): PerformanceSeriesEntry[] {
  const total = points.length
  if (total === 0) return []

  if (total <= MAX_POINTS_ON_AXIS) {
    return points.map((profile, index) => ({
      label: `M${index + 1}`,
      title: `Match ${index + 1}`,
      profile,
    }))
  }

  const bucketSize = Math.ceil(total / MAX_POINTS_ON_AXIS)
  const entries: PerformanceSeriesEntry[] = []

  for (let start = 0; start < total; start += bucketSize) {
    const slice = points.slice(start, start + bucketSize)
    const end = start + slice.length
    const grouped = slice.length > 1

    entries.push({
      label: grouped ? `M${start + 1}-${end}` : `M${end}`,
      title: grouped ? `Matches ${start + 1}-${end} (averaged)` : `Match ${end}`,
      profile: {
        overall: average(slice, 'overall'),
        serving: average(slice, 'serving'),
        returning: average(slice, 'returning'),
        rally: average(slice, 'rally'),
        consistency: average(slice, 'consistency'),
        aggression: average(slice, 'aggression'),
      },
    })
  }

  return entries
}
