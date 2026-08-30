import { API_URL } from "./api";


export interface Point {
    id: number;
    match_id: number;
    serve_number: number;
    serve_result: string;
    rally_outcome: string | null;
    rally_length: number | null;
}


export interface CreatePointData {
    serve_number: number;
    serve_result: string;
    rally_outcome?: string | null;
    rally_length?: number | null;
}


export async function getMatchPoints(
    matchId: number
): Promise<Point[]> {

    const response = await fetch(
        `${API_URL}/matches/${matchId}/points`
    );

    if (!response.ok) {
        throw new Error(
            "Failed to fetch match points"
        );
    }

    return response.json();
}


export async function createPoint(
    matchId: number,
    point: CreatePointData
): Promise<Point> {

    const response = await fetch(
        `${API_URL}/matches/${matchId}/points`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify(point),
        }
    );

    if (!response.ok) {

        const error =
            await response.text();

        console.error(
            "Point creation failed:",
            error
        );

        throw new Error(
            "Failed to create point"
        );
    }

    return response.json();
}


export async function deletePoint(
    pointId: number
): Promise<void> {

    const response = await fetch(
        `${API_URL}/points/${pointId}`,
        {
            method: "DELETE",
        }
    );

    if (!response.ok) {

        const error =
            await response.text();

        console.error(
            "Point deletion failed:",
            error
        );

        throw new Error(
            "Failed to delete point"
        );
    }
}