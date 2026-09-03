import { API_URL } from "./api";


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

    const response = await fetch(
        `${API_URL}/matches/${matchId}/analytics`
    );

    if (!response.ok) {

        const error =
            await response.text();

        console.error(
            "Match analytics request failed:",
            error
        );

        throw new Error(
            "Failed to fetch match analytics"
        );
    }

    return response.json();
}


export async function getPlayerAnalytics(
    playerId: number
): Promise<PlayerAnalytics> {

    const response = await fetch(
        `${API_URL}/players/${playerId}/analytics`
    );

    if (!response.ok) {

        const error =
            await response.text();

        console.error(
            "Player analytics request failed:",
            error
        );

        throw new Error(
            "Failed to fetch player analytics"
        );
    }

    return response.json();
}