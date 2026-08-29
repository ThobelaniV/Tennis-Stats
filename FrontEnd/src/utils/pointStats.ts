import type { PointData } from '../types'

export interface PointStats {
  totalPoints: number
  aces: number
  doubleFaults: number
  firstServePercentage: number
  firstServePointsWonPercentage: number
  secondServePointsWonPercentage: number
  rallyWinPercentage: number
  averageRallyLength: number
}

const zeroStats: PointStats = {
  totalPoints: 0,
  aces: 0,
  doubleFaults: 0,
  firstServePercentage: 0,
  firstServePointsWonPercentage: 0,
  secondServePointsWonPercentage: 0,
  rallyWinPercentage: 0,
  averageRallyLength: 0,
}

// Derives every serve/rally stat shown in QuickStats (live) and the Analytics
// page from the raw point log, so there's one formula instead of the same
// math duplicated in both places. Only counts points this player actually
// served (server 'A', or missing -- points recorded before serve alternation
// existed were always the tracked player's own serve) -- otherwise the
// opponent's service points would inflate "my" serve stats.
export function computePointStats(rawPoints: PointData[]): PointStats {
  const points = rawPoints.filter((p) => (p.server ?? 'A') === 'A')
  if (points.length === 0) return zeroStats

  const aces = points.filter((p) => p.serveOutcome === 'ACE').length
  const doubleFaults = points.filter((p) => p.serveOutcome === 'DOUBLE_FAULT').length

  const firstServeIn = points.filter((p) => p.serveOutcome === 'ACE' || p.serveOutcome === 'FIRST_SERVE')
  const firstServeWon = points.filter(
    (p) => p.serveOutcome === 'ACE' || (p.serveOutcome === 'FIRST_SERVE' && p.rallyOutcome === 'WON'),
  ).length

  // A second serve is only played once the first serve was missed, so a
  // double fault (second serve also missed) belongs in this denominator too.
  const secondServeAttempts = points.filter(
    (p) => p.serveOutcome === 'SECOND_SERVE' || p.serveOutcome === 'DOUBLE_FAULT',
  )
  const secondServeWon = points.filter((p) => p.serveOutcome === 'SECOND_SERVE' && p.rallyOutcome === 'WON').length

  const rallyPoints = points.filter((p) => p.rallyOutcome)
  const rallyWon = rallyPoints.filter((p) => p.rallyOutcome === 'WON').length

  const rallyLengths = points.map((p) => p.rallyLength).filter((n): n is number => typeof n === 'number')

  return {
    totalPoints: points.length,
    aces,
    doubleFaults,
    firstServePercentage: Math.round((firstServeIn.length / points.length) * 100),
    firstServePointsWonPercentage: firstServeIn.length ? Math.round((firstServeWon / firstServeIn.length) * 100) : 0,
    secondServePointsWonPercentage: secondServeAttempts.length
      ? Math.round((secondServeWon / secondServeAttempts.length) * 100)
      : 0,
    rallyWinPercentage: rallyPoints.length ? Math.round((rallyWon / rallyPoints.length) * 100) : 0,
    averageRallyLength: rallyLengths.length
      ? Math.round((rallyLengths.reduce((sum, n) => sum + n, 0) / rallyLengths.length) * 10) / 10
      : 0,
  }
}

export interface RallyBucket {
  range: string
  winPercentage: number
  sampleSize: number
}

// Buckets rally length against win %. Bounded to what PointEntry can actually
// record (rally length 1-4, or "5+") rather than the longer 7-9/10+ ranges a
// full point-by-point tracker might support -- these buckets can actually be
// populated by real data. Same server-'A'-only filter as computePointStats.
export function rallyLengthBuckets(rawPoints: PointData[]): RallyBucket[] {
  const points = rawPoints.filter((p) => (p.server ?? 'A') === 'A')
  // Only points with a rallyOutcome are true rallies -- aces/double faults
  // never reach this stage, even though an ace is stamped with rallyLength: 1.
  const rallyPoints = points.filter((p) => p.rallyOutcome && typeof p.rallyLength === 'number')

  const ranges: { range: string; min: number; max: number }[] = [
    { range: '1–2 shots', min: 1, max: 2 },
    { range: '3–4 shots', min: 3, max: 4 },
    { range: '5+ shots', min: 5, max: Infinity },
  ]

  return ranges.map(({ range, min, max }) => {
    const inBucket = rallyPoints.filter((p) => (p.rallyLength as number) >= min && (p.rallyLength as number) <= max)
    const won = inBucket.filter((p) => p.rallyOutcome === 'WON').length
    return {
      range,
      winPercentage: inBucket.length ? Math.round((won / inBucket.length) * 100) : 0,
      sampleSize: inBucket.length,
    }
  })
}
