import { api } from "./apiClient";

export interface Player {
  id: number;
  first_name: string;
  last_name: string;
  age: number;
}

export interface CreatePlayerData {
  first_name: string;
  last_name: string;
  age: number;
}

export function getPlayers(): Promise<Player[]> {
  return api.get<Player[]>("/players");
}

export function createPlayer(player: CreatePlayerData): Promise<Player> {
  return api.post<Player>("/players", player);
}
