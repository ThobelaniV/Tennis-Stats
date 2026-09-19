import { authFetch, parseApiResponse } from './api'

export interface Opponent {
  id: number
  name: string
  handedness: string | null
  notes: string | null
}

export type OpponentInput = Omit<Opponent, 'id'>

export interface OpponentHistory {
  opponent: Opponent
  total_matches: number
  matches: Array<{
    id: number
    player_id: number
    opponent_name: string
    match_type: string
    court_surface: string
    location: string | null
    match_date: string | null
    status: string
  }>
}

export async function getOpponents(signal?: AbortSignal): Promise<Opponent[]> {
  return parseApiResponse(await authFetch('/opponents', { signal }))
}

export async function saveOpponent(data: OpponentInput, id?: number): Promise<Opponent> {
  return parseApiResponse(await authFetch(id === undefined ? '/opponents' : `/opponents/${id}`, {
    method: id === undefined ? 'POST' : 'PUT', body: JSON.stringify(data),
  }))
}

export async function deleteOpponent(id: number): Promise<void> {
  await parseApiResponse(await authFetch(`/opponents/${id}`, { method: 'DELETE' }))
}

export async function getOpponentHistory(id: number, signal?: AbortSignal): Promise<OpponentHistory> {
  return parseApiResponse(await authFetch(`/opponents/${id}/history`, { signal }))
}
