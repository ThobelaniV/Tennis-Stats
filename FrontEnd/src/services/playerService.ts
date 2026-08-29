const API_URL = "http://127.0.0.1:8000";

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

export async function getPlayers(): Promise<Player[]> {
  const response = await fetch(`${API_URL}/players`);

  if (!response.ok) {
    throw new Error("Failed to fetch players");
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