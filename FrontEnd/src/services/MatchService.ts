import type { Match, MatchFormData } from '../types/Match'
import { loadJSON, saveJSON } from '../utils/storage'

const MATCHES_KEY = 'matchpoint_service_matches'
const PLAYERS_KEY = 'matchpoint_service_players'

interface ServicePlayer {
  id: string
  name: string
  age: number
}

const defaultPlayers: ServicePlayer[] = [
  { id: '1', name: 'Anele Ngxongo', age: 22 },
  { id: '2', name: 'Samkelo Mlotshwa', age: 22 },
  { id: '3', name: 'Luvuyo Shandu', age: 21 },
]

export default class MatchService {
  async getMatches(): Promise<Match[]> {
    return loadJSON<Match[]>(MATCHES_KEY, [])
  }

  async getPlayers(): Promise<ServicePlayer[]> {
    return loadJSON<ServicePlayer[]>(PLAYERS_KEY, defaultPlayers)
  }

  async createMatch(data: MatchFormData): Promise<Match> {
    const matches = loadJSON<Match[]>(MATCHES_KEY, [])
    const match: Match = {
      id: matches.length ? Math.max(...matches.map((m) => m.id)) + 1 : 1,
      playerName: data.playerName,
      opponentName: data.opponentName,
      result: 'WIN',
      score: '—',
      sets: '—',
      date: data.date || new Date().toISOString().slice(0, 10),
    }
    saveJSON(MATCHES_KEY, [...matches, match])
    return match
  }
}
