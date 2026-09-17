import {
  authFetch,
  parseApiResponse,
} from "./api";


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
  const response = await authFetch(
    "/players"
  );

  return parseApiResponse<Player[]>(
    response
  );
}


export async function getPlayer(
  playerId: number
): Promise<Player> {
  const response = await authFetch(
    `/players/${playerId}`
  );

  return parseApiResponse<Player>(
    response
  );
}


export async function createPlayer(
  player: CreatePlayerData
): Promise<Player> {
  const response = await authFetch(
    "/players",
    {
      method: "POST",
      body: JSON.stringify(player),
    }
  );

  return parseApiResponse<Player>(
    response
  );
}


export async function updatePlayer(
  playerId: number,
  player: UpdatePlayerData
): Promise<Player> {
  const response = await authFetch(
    `/players/${playerId}`,
    {
      method: "PUT",
      body: JSON.stringify(player),
    }
  );

  return parseApiResponse<Player>(
    response
  );
}


export async function deletePlayer(
  playerId: number
): Promise<void> {
  const response = await authFetch(
    `/players/${playerId}`,
    {
      method: "DELETE",
    }
  );

  await parseApiResponse<{
    message: string;
  }>(response);
}