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

export interface Match {
  id: string
  playerAId: string
  // A guest opponent (not in the roster) has no id, just a typed-in name.
  playerBId?: string
  playerBName: string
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
}

// Fields collected on the Create Match form. id/createdAt/status/state are filled in by DataContext.
export interface NewMatchInput {
  playerAId: string
  playerBId?: string
  playerBName: string
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet'
  location?: string
  playedAt: string
  startTime?: string
  tournamentName?: string
  tournamentType?: string
  format?: 'Singles' | 'Doubles'
}

export interface AuthUser {
  name: string
  email: string
  role: string
  avatar?: string
}
