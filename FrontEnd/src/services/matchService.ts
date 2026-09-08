import { API_URL } from "./api";

/* =========================================================
   LIVE MATCH STATE TYPES
   ========================================================= */

export interface LiveStatePoint {
  serveOutcome: string;
  rallyOutcome?: string;
  rallyLength?: number;
  shotType?: "FOREHAND" | "BACKHAND" | "NET_VOLLEY";
  rallyEnd?: "WINNER" | "OPPONENT_HIT_NET" | "OPPONENT_HIT_OUT" | "PLAYER_HIT_NET" | "PLAYER_HIT_OUT";
  breakPoint?: boolean;
  server?: "A" | "B";
}

export interface LiveState {
  sets?: Array<{
    a: number;
    b: number;
  }>;

  winner?: "A" | "B" | null;

  game_points?: {
    a: number;
    b: number;
  };

  current_server?: "A" | "B";

  server_points_this_turn?: 0 | 1;

  serve_attempt?: 1 | 2;

  aces?: number;

  double_faults?: number;

  point_log?: LiveStatePoint[];
}

/* =========================================================
   MATCH
   ========================================================= */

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

  /*
   * Stores the unfinished/live tennis score state.
   *
   * This allows a match to be restored after refreshing
   * the browser or opening it again later.
   */
  live_state: LiveState | null;
}

/* =========================================================
   CREATE MATCH
   ========================================================= */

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

  live_state?: LiveState | null;
}

/* =========================================================
   UPDATE MATCH
   ========================================================= */

/*
 * Matches the backend's MatchUpdate schema.
 *
 * Every field is optional.
 *
 * Fields that are not supplied are left unchanged by
 * the backend.
 */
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

  live_state?: LiveState | null;
}

/* =========================================================
   GET ALL MATCHES
   ========================================================= */

export async function getMatches(): Promise<Match[]> {
  const response = await fetch(
    `${API_URL}/matches`
  );

  if (!response.ok) {
    throw new Error(
      "Failed to fetch matches"
    );
  }

  return response.json();
}

/* =========================================================
   GET ONE MATCH
   ========================================================= */

export async function getMatch(
  matchId: number
): Promise<Match> {
  const response = await fetch(
    `${API_URL}/matches/${matchId}`
  );

  if (!response.ok) {
    throw new Error(
      "Failed to fetch match"
    );
  }

  return response.json();
}

/* =========================================================
   CREATE MATCH
   ========================================================= */

export async function createMatch(
  match: CreateMatchData
): Promise<Match> {
  const response = await fetch(
    `${API_URL}/matches`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(match),
    }
  );

  if (!response.ok) {
    const error =
      await response.text();

    console.error(
      "Match creation failed:",
      error
    );

    throw new Error(
      "Failed to create match"
    );
  }

  return response.json();
}

/* =========================================================
   UPDATE MATCH
   ========================================================= */

/*
 * The backend's MatchUpdate schema is a true
 * partial update.
 *
 * Only fields included in the request are changed.
 */
export async function updateMatch(
  matchId: number,
  match: UpdateMatchData
): Promise<Match> {
  const response = await fetch(
    `${API_URL}/matches/${matchId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(match),
    }
  );

  if (!response.ok) {
    const error =
      await response.text();

    console.error(
      "Match update failed:",
      error
    );

    throw new Error(
      "Failed to update match"
    );
  }

  return response.json();
}

/* =========================================================
   DELETE MATCH
   ========================================================= */

/*
 * A 404 means the match is already gone.
 *
 * That is acceptable for callers such as player cleanup.
 */
export async function deleteMatch(
  matchId: number
): Promise<void> {
  const response = await fetch(
    `${API_URL}/matches/${matchId}`,
    {
      method: "DELETE",
    }
  );

  if (
    !response.ok &&
    response.status !== 404
  ) {
    const error =
      await response.text();

    console.error(
      "Match deletion failed:",
      error
    );

    throw new Error(
      "Failed to delete match"
    );
  }
}