import {
  authFetch,
  parseApiResponse,
} from "./api";


export interface MatchAnalytics {
  match_id: number;

  total_points: number;

  aces: number;
  double_faults: number;

  first_serve_percentage: number;
  first_serve_points_won_percentage: number;
  second_serve_points_won_percentage: number;

  rally_win_percentage: number;
  average_rally_length: number;
}


export interface RallyBreakdown {
  one_to_three: number;
  four_to_six: number;
  seven_to_nine: number;
  ten_plus: number;
}


export interface PlayerAnalytics {
  player_id: number;

  total_matches: number;
  total_points: number;

  aces: number;
  double_faults: number;

  first_serve_percentage: number;
  first_serve_points_won_percentage: number;
  second_serve_points_won_percentage: number;

  rally_win_percentage: number;
  average_rally_length: number;

  rally_breakdown: RallyBreakdown;
}


export async function getMatchAnalytics(
  matchId: number
): Promise<MatchAnalytics> {

  const response = await authFetch(
    `/matches/${matchId}/analytics`
  );

  return parseApiResponse<MatchAnalytics>(
    response
  );
}


export async function getPlayerAnalytics(
  playerId: number
): Promise<PlayerAnalytics> {

  const response = await authFetch(
    `/players/${playerId}/analytics`
  );

  return parseApiResponse<PlayerAnalytics>(
    response
  );
}