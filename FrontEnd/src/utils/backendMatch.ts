import type { Handedness, Match, Player, PointData, Sex } from '../types'
import type { Match as BackendMatch } from '../services/matchService'
import type { Player as BackendPlayer } from '../services/playerService'
import { getOpponentSticker } from './opponentSticker'

// The Matches/Create-Match pages talk to the FastAPI backend, while live
// scoring (and the dashboard/analytics pages) read the local DataContext
// store. These adapters map a backend record onto the shape DataContext
// expects so a backend match can be opened directly in live scoring.

const SURFACES: Match['surface'][] = ['Hard', 'Clay', 'Grass', 'Carpet']

function toFrontendStatus(status: string): Match['status'] {
  if (status === 'LIVE') return 'in_progress'
  if (status === 'COMPLETED') return 'completed'
  return 'upcoming'
}

// The completed/scored parts of a match (sets, winner, point log, aces/double
// faults) live entirely in live_state, not on the match row itself. Every
// caller of adaptBackendMatch (Dashboard, Analytics, Player Analytics) needs
// this to render real scores and win/loss -- without it every match looks
// like an unplayed 0-0 with no winner, which reads as a loss everywhere a
// win is checked with `state.winner === 'A'`.
function adaptBackendPointLog(match: BackendMatch): PointData[] {
  const pointLog = match.live_state?.point_log

  if (!pointLog) return []

  return pointLog.map(
    (point): PointData => ({
      serveOutcome: point.serveOutcome,
      rallyOutcome: point.rallyOutcome,
      rallyLength: point.rallyLength,
      shotType:
        point.shotType === 'FOREHAND' || point.shotType === 'BACKHAND' || point.shotType === 'NET_VOLLEY'
          ? point.shotType
          : undefined,
      rallyEnd:
        point.rallyEnd === 'WINNER' ||
        point.rallyEnd === 'OPPONENT_HIT_NET' ||
        point.rallyEnd === 'OPPONENT_HIT_OUT' ||
        point.rallyEnd === 'PLAYER_HIT_NET' ||
        point.rallyEnd === 'PLAYER_HIT_OUT'
          ? point.rallyEnd
          : undefined,
      breakPoint: typeof point.breakPoint === 'boolean' ? point.breakPoint : undefined,
      server: point.server === 'A' || point.server === 'B' ? point.server : undefined,
    }),
  )
}

export function adaptBackendMatch(match: BackendMatch): Match {
  const surface = SURFACES.find((s) => s === match.court_surface) ?? 'Hard'

  const playedAt =
    match.played_at ??
    (match.match_date ? `${match.match_date}T00:00:00` : new Date().toISOString())

  const liveState = match.live_state

  const winner = liveState?.winner === 'A' || liveState?.winner === 'B' ? liveState.winner : undefined

  return {
    id: String(match.id),
    playerAId: String(match.player_id),
    opponentId: match.opponent_id != null ? String(match.opponent_id) : undefined,
    playerBId: liveState?.opponent_profile?.player_id != null ? String(liveState.opponent_profile.player_id) : undefined,
    opponentProfile: liveState?.opponent_profile,
    playerBName: match.opponent_name,
    opponentSticker: getOpponentSticker(match.id),
    partnerName: match.partner_name ?? undefined,
    opponentPartnerName: match.opponent_partner_name ?? undefined,
    status: toFrontendStatus(match.status),
    state: {
      sets: liveState?.sets?.map((set) => ({ a: set.a, b: set.b })) ?? [],
      winner,
    },
    gamePoints: {
      a: liveState?.game_points?.a ?? 0,
      b: liveState?.game_points?.b ?? 0,
    },
    surface,
    location: match.location ?? undefined,
    playedAt,
    createdAt: new Date().toISOString(),
    startTime: match.start_time ?? undefined,
    format: match.match_type === 'Doubles' ? 'Doubles' : 'Singles',
    bestOf: match.best_of === 5 ? 5 : 3,
    stats: {
      aces: liveState?.aces ?? 0,
      doubleFaults: liveState?.double_faults ?? 0,
    },
    pointLog: adaptBackendPointLog(match),
    currentServer: liveState?.current_server === 'B' ? 'B' : 'A',
    serverPointsThisTurn: liveState?.server_points_this_turn === 1 ? 1 : 0,
    serveAttempt: liveState?.serve_attempt === 2 ? 2 : 1,
  }
}

export function adaptBackendPlayer(player: BackendPlayer): Player {
  return {
    id: String(player.id),
    name: player.first_name,
    surname: player.last_name,
    createdAt: new Date().toISOString(),
    age: player.age,
    handedness: (player.handedness as Handedness) ?? undefined,
    sex: (player.sex as Sex) ?? undefined,
    height: player.height ?? undefined,
    photo: player.photo ?? undefined,
  }
}
