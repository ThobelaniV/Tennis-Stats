import {
  authFetch,
  parseApiResponse,
} from "./api";


/* =========================================================
   LIVE MATCH STATE TYPES
   ========================================================= */

export interface LiveStatePoint {
  serveOutcome: string;
  rallyOutcome?: string;
  rallyLength?: number;
  shotType?: "FOREHAND" | "BACKHAND" | "NET_VOLLEY";
  rallyEnd?:
    | "WINNER"
    | "OPPONENT_HIT_NET"
    | "OPPONENT_HIT_OUT"
    | "PLAYER_HIT_NET"
    | "PLAYER_HIT_OUT";
  breakPoint?: boolean;
  server?: "A" | "B";
}


export interface LiveState {
  opponent_profile?: {
    player_id?: number;
    age?: number;
    sex?: 'Female' | 'Male' | 'Other' | null;
    handedness?: 'Right' | 'Left' | 'Ambidextrous' | null;
    form: Array<'W' | 'L'>;
  };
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

  opponent_id: number | null;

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

  live_state: LiveState | null;
}


/* =========================================================
   CREATE MATCH
   ========================================================= */

export interface CreateMatchData {
  player_id: number;

  // Links this match to an already-known cached Opponent record (see
  // opponentService) instead of leaving the backend to resolve/create one
  // purely by matching opponent_name -- set it whenever the coach picked a
  // previous opponent rather than typing a fresh name.
  opponent_id?: number | null;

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

export interface UpdateMatchData {
  player_id?: number;

  opponent_id?: number | null;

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
  const response = await authFetch(
    "/matches"
  );

  return parseApiResponse<Match[]>(
    response
  );
}


/* =========================================================
   GET ONE MATCH
   ========================================================= */

export async function getMatch(
  matchId: number
): Promise<Match> {
  const response = await authFetch(
    `/matches/${matchId}`
  );

  return parseApiResponse<Match>(
    response
  );
}


/* =========================================================
   CREATE MATCH
   ========================================================= */

export async function createMatch(
  match: CreateMatchData
): Promise<Match> {
  const response = await authFetch(
    "/matches",
    {
      method: "POST",
      body: JSON.stringify(match),
    }
  );

  return parseApiResponse<Match>(
    response
  );
}


/* =========================================================
   UPDATE MATCH
   ========================================================= */

export async function updateMatch(
  matchId: number,
  match: UpdateMatchData
): Promise<Match> {
  const response = await authFetch(
    `/matches/${matchId}`,
    {
      method: "PUT",
      body: JSON.stringify(match),
    }
  );

  return parseApiResponse<Match>(
    response
  );
}


/* =========================================================
   DELETE MATCH
   ========================================================= */

export async function deleteMatch(
  matchId: number
): Promise<void> {
  const response = await authFetch(
    `/matches/${matchId}`,
    {
      method: "DELETE",
    }
  );

  if (response.status === 404) {
    return;
  }

  await parseApiResponse<{
    message: string;
  }>(response);
}
