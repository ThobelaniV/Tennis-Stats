import type { PointData, Side } from '../types'

// Who won a recorded point. Every outcome is relative to who served
// (point.server, defaulting to 'A' for points recorded before serve
// alternation existed): an ace goes to the server, a double fault to the
// returner, and "Rally Won" / "Rally Lost" mean the server won or lost the
// rally -- so on the opponent's serve, "Rally Won" gives the point to the
// opponent.
export function pointWinner(point: PointData): Side {
  const server = point.server ?? 'A'
  const returner: Side = server === 'A' ? 'B' : 'A'
  if (point.serveOutcome === 'ACE') return server
  if (point.serveOutcome === 'DOUBLE_FAULT') return returner
  return point.rallyOutcome === 'WON' ? server : returner
}

// Running point-margin (A's points won minus B's) after each point, in the
// order they were played -- the dataset behind the Match Momentum chart.
// Unlike computePointStats, this uses every point in the log regardless of
// who served, since a point's winner matters to the match score no matter
// whose serve it was.
export function momentumSeries(points: PointData[]): number[] {
  let margin = 0
  return points.map((point) => {
    margin += pointWinner(point) === 'A' ? 1 : -1
    return margin
  })
}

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
