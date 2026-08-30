import { API_URL } from "./api";


// Mirrors the backend's /matches/:id/analytics response. Note it does NOT
// include serve-points-won -- derive that from the raw points via
// computeServePointsWon in pointService.
export interface MatchAnalytics {
    total_points: number;
    aces: number;
    double_faults: number;
    first_serve_percentage: number;
    rally_win_percentage: number;
    average_rally_length: number;
}


export async function getMatchAnalytics(
    matchId: number
): Promise<MatchAnalytics> {

    const response = await fetch(
        `${API_URL}/matches/${matchId}/analytics`
    );

    if (!response.ok) {
        throw new Error(
            "Failed to fetch match analytics"
        );
    }

    return response.json();
}


export async function getPlayerAnalytics(
    playerId: number
) {

    const response = await fetch(
        `${API_URL}/players/${playerId}/analytics`
    );

    if (!response.ok) {
        throw new Error(
            "Failed to fetch player analytics"
        );
    }

    return response.json();
}