const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://matchpoint-backend-v286.onrender.com";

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