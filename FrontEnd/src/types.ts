export type Side = 'A' | 'B'

export type Handedness = 'Right' | 'Left'
export type Sex = 'Female' | 'Male' | 'Other'

export interface Player {
  id: string
  // First/given name. Combine with `surname` for display via utils/playerName.
  name: string
  createdAt: string
  surname?: string
  age?: number
  handedness?: Handedness
  sex?: Sex
  // Height in centimetres.
  height?: number
  // Data URL (base64) for the player's uploaded profile picture, if any.
  photo?: string
  // Freeform coaching content, edited on the player analytics page.
  suggestedTraining?: string
  coachNote?: string
}

// Fields collected on the "add player" form. id/createdAt are filled in by DataContext.
export interface NewPlayerInput {
  name: string
  surname?: string
  age?: number
  handedness?: Handedness
  sex?: Sex
  height?: number
  photo?: string
}

export interface SetScore {
  a: number
  b: number
}

export interface MatchState {
  sets: SetScore[]
  winner?: Side
}

export type MatchStatus = 'in_progress' | 'completed'

// Running totals recorded during live scoring (see LiveMatchPage), kept on the
// match so per-player averages (aces/game, etc.) survive after the match ends.
export interface MatchStats {
  aces: number
  doubleFaults: number
}

export interface Match {
  id: string
  playerAId: string
  // A guest opponent (not in the roster) has no id, just a typed-in name.
  playerBId?: string
  playerBName: string
  // Doubles partners -- typed-in names, same as playerBName, collected only
  // when format is 'Doubles'.
  partnerName?: string
  opponentPartnerName?: string
  status: MatchStatus
  state: MatchState
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet'
  location?: string
  playedAt: string
  createdAt: string
  completedAt?: string
  // Optional context collected on the Create Match form.
  startTime?: string
  tournamentName?: string
  tournamentType?: string
  format?: 'Singles' | 'Doubles'
  // Sets needed to win the match. Missing on older matches -- treat as 3 (applyGameWin's default).
  bestOf?: 3 | 5
  stats?: MatchStats
}

// Fields collected on the Create Match form. id/createdAt/status/state are filled in by DataContext.
export interface NewMatchInput {
  playerAId: string
  playerBId?: string
  playerBName: string
  partnerName?: string
  opponentPartnerName?: string
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet'
  location?: string
  playedAt: string
  startTime?: string
  tournamentName?: string
  tournamentType?: string
  format?: 'Singles' | 'Doubles'
  bestOf?: 3 | 5
}

export interface AuthUser {
  name: string
  email: string
  role: string
  avatar?: string
}
