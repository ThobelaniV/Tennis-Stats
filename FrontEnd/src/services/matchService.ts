import { API_URL } from "./api";

export interface Match {
  id: number;
  player_id: number;
  opponent_name: string;
  match_type: string;
  court_surface: string;
  match_date: string | null;
  status: string;
}

export interface CreateMatchData {
  player_id: number;
  opponent_name: string;
  match_type: string;
  court_surface: string;
  match_date?: string | null;
  status?: string;
}

export async function getMatches(): Promise<Match[]> {
  const response = await fetch(`${API_URL}/matches`);

  if (!response.ok) {
    throw new Error("Failed to fetch matches");
  }

  return response.json();
}

export async function createMatch(
  match: CreateMatchData
): Promise<Match> {
  const response = await fetch(`${API_URL}/matches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(match),
  });

  if (!response.ok) {
    throw new Error("Failed to create match");
  }

  return response.json();
}

// The backend's PUT /matches/{id} replaces the whole record (there's no
// partial-update schema), so callers must pass every field, not just the
// one(s) changing.
export async function updateMatch(
  matchId: number,
  match: CreateMatchData
): Promise<Match> {
  const response = await fetch(`${API_URL}/matches/${matchId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(match),
  });

  if (!response.ok) {
    throw new Error("Failed to update match");
  }

  return response.json();
}