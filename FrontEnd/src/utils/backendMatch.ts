import type { Handedness, Match, Player, Sex } from '../types'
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

export function adaptBackendMatch(match: BackendMatch): Match {
  const surface = SURFACES.find((s) => s === match.court_surface) ?? 'Hard'

  const playedAt =
    match.played_at ??
    (match.match_date ? `${match.match_date}T00:00:00` : new Date().toISOString())

  return {
    id: String(match.id),
    playerAId: String(match.player_id),
    playerBName: match.opponent_name,
    opponentSticker: getOpponentSticker(match.id),
    partnerName: match.partner_name ?? undefined,
    opponentPartnerName: match.opponent_partner_name ?? undefined,
    status: toFrontendStatus(match.status),
    state: { sets: [] },
    surface,
    location: match.location ?? undefined,
    playedAt,
    createdAt: new Date().toISOString(),
    startTime: match.start_time ?? undefined,
    format: match.match_type === 'Doubles' ? 'Doubles' : 'Singles',
    bestOf: match.best_of === 5 ? 5 : 3,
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
