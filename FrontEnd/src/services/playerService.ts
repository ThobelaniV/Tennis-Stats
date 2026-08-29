import { API_URL } from "./api";

export interface Player {
  id: number;
  first_name: string;
  last_name: string;
  age: number;
  handedness: string | null;
  sex: string | null;
  height: number | null;
  photo: string | null;
}

export interface CreatePlayerData {
  first_name: string;
  last_name: string;
  age: number;
  handedness?: string | null;
  sex?: string | null;
  height?: number | null;
  photo?: string | null;
}

export interface UpdatePlayerData {
  first_name?: string;
  last_name?: string;
  age?: number;
  handedness?: string | null;
  sex?: string | null;
  height?: number | null;
  photo?: string | null;
}

export async function getPlayers(): Promise<Player[]> {
  const response = await fetch(`${API_URL}/players`);

  if (!response.ok) {
    throw new Error("Failed to fetch players");
  }

  return response.json();
}

export async function getPlayer(
  playerId: number
): Promise<Player> {
  const response = await fetch(`${API_URL}/players/${playerId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch player");
  }

  return response.json();
}

export async function createPlayer(
  player: CreatePlayerData
): Promise<Player> {
  const response = await fetch(`${API_URL}/players`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(player),
  });

  if (!response.ok) {
    throw new Error("Failed to create player");
  }

  return response.json();
}

export async function updatePlayer(
  playerId: number,
  player: UpdatePlayerData
): Promise<Player> {
  const response = await fetch(`${API_URL}/players/${playerId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(player),
  });

  if (!response.ok) {
    throw new Error("Failed to update player");
  }

  return response.json();
}

export async function deletePlayer(
  playerId: number
): Promise<void> {
  const response = await fetch(`${API_URL}/players/${playerId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete player");
  }
}