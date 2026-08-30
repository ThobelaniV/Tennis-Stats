import { API_URL } from "./api";
import type { PointData } from "../types";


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


// The scoring UI records a serve outcome as ACE / DOUBLE_FAULT / FIRST_SERVE /
// SECOND_SERVE and keeps that detail locally for analytics. The backend's
// serve_result enum, though, is only IN / ACE / DOUBLE_FAULT: first vs second
// serve is carried by serve_number, and it rejects any rally data on an ace or
// double fault. This maps a locally-recorded point onto that payload shape.
export function toCreatePointData(
    point: PointData,
    serveNumber: number
): CreatePointData {

    const serveEndedPoint =
        point.serveOutcome === "ACE" ||
        point.serveOutcome === "DOUBLE_FAULT";

    return {
        serve_number: serveNumber,

        serve_result: serveEndedPoint
            ? point.serveOutcome
            : "IN",

        rally_outcome: serveEndedPoint
            ? null
            : point.rallyOutcome ?? null,

        rally_length: serveEndedPoint
            ? null
            : point.rallyLength ?? null,
    };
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