import { API_URL } from "./api";

export interface Match {
  id: number;
  player_id: number;
  opponent_name: string;

  partner_name: string | null;
  opponent_partner_name: string | null;

  match_type: string;
  court_surface: string;

  location: string | null;
  match_date: string | null;
  played_at: string | null;
  start_time: string | null;
  best_of: number | null;

  status: string;
}

export interface CreateMatchData {
  player_id: number;
  opponent_name: string;

  partner_name?: string | null;
  opponent_partner_name?: string | null;

  match_type: string;
  court_surface: string;

  location?: string | null;
  match_date?: string | null;
  played_at?: string | null;
  start_time?: string | null;
  best_of?: number | null;

  status?: string;
}

export interface UpdateMatchData {
  player_id?: number;
  opponent_name?: string;

  partner_name?: string | null;
  opponent_partner_name?: string | null;

  match_type?: string;
  court_surface?: string;

  location?: string | null;
  match_date?: string | null;
  played_at?: string | null;
  start_time?: string | null;
  best_of?: number | null;

  status?: string;
}


export async function getMatches(): Promise<Match[]> {
  const response = await fetch(`${API_URL}/matches`);

  if (!response.ok) {
    throw new Error("Failed to fetch matches");
  }

  return response.json();
}


export async function getMatch(
  matchId: number
): Promise<Match> {
  const response = await fetch(
    `${API_URL}/matches/${matchId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch match");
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
    const error = await response.text();

    console.error(
      "Match creation failed:",
      error
    );

    throw new Error("Failed to create match");
  }

  return response.json();
}

<<<<<<< HEAD
<<<<<<< HEAD

export async function updateMatch(
  matchId: number,
  match: UpdateMatchData
): Promise<Match> {
  const response = await fetch(
    `${API_URL}/matches/${matchId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(match),
    }
  );

  if (!response.ok) {
    const error = await response.text();

    console.error(
      "Match update failed:",
      error
    );

=======
=======
>>>>>>> 26b0101b04a9ccc22116c873195d7c169bc379fb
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
<<<<<<< HEAD
>>>>>>> 26b0101b04a9ccc22116c873195d7c169bc379fb
=======
>>>>>>> 26b0101b04a9ccc22116c873195d7c169bc379fb
    throw new Error("Failed to update match");
  }

  return response.json();
<<<<<<< HEAD
<<<<<<< HEAD
}


export async function deleteMatch(
  matchId: number
): Promise<void> {
  const response = await fetch(
    `${API_URL}/matches/${matchId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete match");
  }
=======
>>>>>>> 26b0101b04a9ccc22116c873195d7c169bc379fb
=======
>>>>>>> 26b0101b04a9ccc22116c873195d7c169bc379fb
}