export interface Match {
  id: number
  playerName: string
  opponentName: string
  result: 'WIN' | 'LOSS'
  score: string
  sets: string
  date: string
}

export interface MatchFormData {
  playerId: string
  playerName: string
  playerAge: number
  opponentName: string
  opponentAge: number
  date: string
  startTime: string
  surface: 'Hard' | 'Clay' | 'Grass'
  tournamentName: string
  tournamentType: string
  format: 'Singles' | 'Doubles'
}
