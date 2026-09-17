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

export interface PointClassificationBreakdown {
  totalPoints: number
  wonByType: { label: string; value: number }[]
  lostByType: { label: string; value: number }[]
  forehandWinners: number
  forehandErrors: number
  backhandWinners: number
  backhandErrors: number
  netVolleyWins: number
  netVolleyErrors: number
  opponentErrors: number
  playerErrors: number
  aces: number
  faults: number
  doubleFaults: number
  breakPoints: number
  breakPointsWon: number
  breakPointWinPercentage: number
  rallyLengthBreakdown: { label: string; value: number }[]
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

const zeroClassificationBreakdown: PointClassificationBreakdown = {
  totalPoints: 0,
  wonByType: [],
  lostByType: [],
  forehandWinners: 0,
  forehandErrors: 0,
  backhandWinners: 0,
  backhandErrors: 0,
  netVolleyWins: 0,
  netVolleyErrors: 0,
  opponentErrors: 0,
  playerErrors: 0,
  aces: 0,
  faults: 0,
  doubleFaults: 0,
  breakPoints: 0,
  breakPointsWon: 0,
  breakPointWinPercentage: 0,
  rallyLengthBreakdown: [],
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

export interface PerformanceProfile {
  serving: number
  returning: number
  rally: number
  consistency: number
  aggression: number
  overall: number
}

// The same five figures plotted on the Performance radar (see
// AnalyticsPage's radarMetrics), collapsed into one shared formula so every
// place that shows a "Serving"/"Consistency"/etc. figure -- a single match's
// radar or a trend across many matches (PerformanceEvolution) -- reads the
// same number for the same points, instead of two near-identical formulas
// drifting apart. `faults` deliberately counts every point in the log, not
// just this player's serves, matching the original radar calculation.
export function computePerformanceProfile(points: PointData[]): PerformanceProfile {
  const stats = computePointStats(points)
  const faults = points.filter((p) => p.serveOutcome === 'SECOND_SERVE' || p.serveOutcome === 'DOUBLE_FAULT').length

  const serving = stats.firstServePercentage
  const returning = stats.secondServePointsWonPercentage
  const rally = stats.rallyWinPercentage
  const consistency = Math.max(0, 100 - faults * 4)
  const aggression = Math.min(100, stats.aces * 12 + stats.rallyWinPercentage / 2)
  const overall = Math.round((serving + returning + rally + consistency + aggression) / 5)

  return { serving, returning, rally, consistency, aggression, overall }
}

export function computePointClassificationStats(rawPoints: PointData[]): PointClassificationBreakdown {
  const points = rawPoints.filter((p) => (p.server ?? 'A') === 'A')
  if (points.length === 0) return zeroClassificationBreakdown

  const wonPoints = points.filter((point) => pointWinner(point) === 'A')
  const lostPoints = points.filter((point) => pointWinner(point) === 'B')

  const categorise = (items: PointData[], key: 'shotType' | 'rallyEnd') => {
    const values = items.reduce<Record<string, number>>((acc, point) => {
      const value = key === 'shotType' ? point.shotType : point.rallyEnd
      if (!value) return acc
      acc[value] = (acc[value] ?? 0) + 1
      return acc
    }, {})

    return Object.entries(values).map(([label, value]) => ({
      label: label
        .replace('NET_VOLLEY', 'Net/Volley')
        .replace('FOREHAND', 'Forehand')
        .replace('BACKHAND', 'Backhand')
        .replace('WINNER', 'Winner')
        .replace('OPPONENT_HIT_NET', 'Opp. net')
        .replace('OPPONENT_HIT_OUT', 'Opp. out')
        .replace('PLAYER_HIT_NET', 'Player net')
        .replace('PLAYER_HIT_OUT', 'Player out'),
      value,
    }))
  }

  const wonByType = categorise(wonPoints, 'shotType')
  const lostByType = categorise(lostPoints, 'shotType')

  const forehandWinners = wonPoints.filter((point) => point.shotType === 'FOREHAND').length
  const forehandErrors = lostPoints.filter((point) => point.shotType === 'FOREHAND').length
  const backhandWinners = wonPoints.filter((point) => point.shotType === 'BACKHAND').length
  const backhandErrors = lostPoints.filter((point) => point.shotType === 'BACKHAND').length
  const netVolleyWins = wonPoints.filter((point) => point.shotType === 'NET_VOLLEY').length
  const netVolleyErrors = lostPoints.filter((point) => point.shotType === 'NET_VOLLEY').length

  const opponentErrors = points.filter((point) => point.rallyEnd && ['OPPONENT_HIT_NET', 'OPPONENT_HIT_OUT'].includes(point.rallyEnd) && pointWinner(point) === 'A').length
  const playerErrors = points.filter((point) => point.rallyEnd && ['PLAYER_HIT_NET', 'PLAYER_HIT_OUT'].includes(point.rallyEnd) && pointWinner(point) === 'B').length

  const aces = points.filter((point) => point.serveOutcome === 'ACE').length
  const faults = points.filter((point) => point.serveOutcome === 'FIRST_SERVE' || point.serveOutcome === 'SECOND_SERVE').length
  const doubleFaults = points.filter((point) => point.serveOutcome === 'DOUBLE_FAULT').length

  const breakPoints = points.filter((point) => point.breakPoint).length
  const breakPointsWon = points.filter((point) => point.breakPoint && pointWinner(point) === 'A').length

  const rallyLengths = points
    .map((point) => point.rallyLength)
    .filter((value): value is number => typeof value === 'number')

  const rallyLengthBreakdown = [
    { label: '1', value: rallyLengths.filter((length) => length === 1).length },
    { label: '2', value: rallyLengths.filter((length) => length === 2).length },
    { label: '3', value: rallyLengths.filter((length) => length === 3).length },
    { label: '4', value: rallyLengths.filter((length) => length === 4).length },
    { label: '5+', value: rallyLengths.filter((length) => length >= 5 && length < 10).length },
    { label: '10+', value: rallyLengths.filter((length) => length >= 10).length },
  ]

  return {
    totalPoints: points.length,
    wonByType,
    lostByType,
    forehandWinners,
    forehandErrors,
    backhandWinners,
    backhandErrors,
    netVolleyWins,
    netVolleyErrors,
    opponentErrors,
    playerErrors,
    aces,
    faults,
    doubleFaults,
    breakPoints,
    breakPointsWon,
    breakPointWinPercentage: breakPoints ? Math.round((breakPointsWon / breakPoints) * 100) : 0,
    rallyLengthBreakdown,
  }
}
