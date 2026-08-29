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

export type MatchStatus = 'upcoming' | 'in_progress' | 'completed'

// Running totals recorded during live scoring (see LiveMatchPage), kept on the
// match so per-player averages (aces/game, etc.) survive after the match ends.
export interface MatchStats {
  aces: number
  doubleFaults: number
}

<<<<<<< HEAD
export interface MatchAnalytics {
  totalPoints: number
  aces: number
  doubleFaults: number
  firstServePercentage: number
  firstServePointsWonPercentage: number
  secondServePointsWonPercentage: number
  rallyWinPercentage: number
  averageRallyLength: number
}

// One serve+rally recorded during live scoring (see PointEntry). Always
// recorded from the tracked roster player's (playerAId's) own serve --
// serveOutcome is one of ACE/FIRST_SERVE/SECOND_SERVE/DOUBLE_FAULT,
// rallyOutcome ('WON'/'LOST') and rallyLength are only set once a rally
// actually happens (i.e. the serve wasn't an ace or double fault).
=======
// One serve+rally recorded during live scoring (see PointEntry). serveOutcome
// is one of ACE/FIRST_SERVE/SECOND_SERVE/DOUBLE_FAULT, rallyOutcome
// ('WON'/'LOST') and rallyLength are only set once a rally actually happens
// (i.e. the serve wasn't an ace or double fault). rallyOutcome/rallyLength
// are always relative to `server` (WON = the server won the rally).
>>>>>>> d32fbab794edaba4127945d988c489415973f530
export interface PointData {
  serveOutcome: string
  rallyOutcome?: string
  rallyLength?: number
  // Who served this point. Missing on points recorded before serve
  // alternation existed -- treat as 'A' (the app's original assumption).
  server?: Side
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
  format?: 'Singles' | 'Doubles'
  // Sets needed to win the match. Missing on older matches -- treat as 3 (applyGameWin's default).
  bestOf?: 3 | 5
  stats?: MatchStats
  // Derived serve/rally analytics for the full match, persisted alongside the
  // final score so the summary includes both the result and the performance data.
  analytics?: MatchAnalytics
  // Full point-by-point log recorded during live scoring, kept on the match so
  // serve/rally analytics survive after the match ends and after navigation
  // (see LiveMatchPage and utils/pointStats).
  pointLog?: PointData[]
  // Serve alternates every 2 points: currentServer is who serves the next
  // point, serverPointsThisTurn is how many of their 2 points have already
  // been decided (0 or 1). Missing on older matches -- treat as 'A' / 0.
  currentServer?: Side
  serverPointsThisTurn?: 0 | 1
  // Which serve attempt (First/Second) the NEXT point starts on. Toggles
  // every time a point is fully decided (1<->2), independent of the 2-point
  // server rotation above -- a point decided from the first attempt (no
  // fault) makes the next point start on Second Serve; one decided from the
  // second attempt (whether via a fault-retry or already starting there)
  // resets the next point back to First Serve. Missing on older matches -- treat as 1.
  serveAttempt?: 1 | 2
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
  format?: 'Singles' | 'Doubles'
  bestOf?: 3 | 5
}

export interface AuthUser {
  name: string
  email: string
  role: string
  avatar?: string
}
