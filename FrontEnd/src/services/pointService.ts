import {
  authFetch,
  parseApiResponse,
} from "./api";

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
  shot_type?: string | null;
  rally_end?: string | null;
  break_point?: boolean | null;
}


// The scoring UI records a serve outcome as ACE / DOUBLE_FAULT /
// FIRST_SERVE / SECOND_SERVE and keeps that detail locally for
// analytics.
//
// The backend stores first/second serve using serve_number and
// accepts IN / ACE / DOUBLE_FAULT for serve_result.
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

    shot_type: serveEndedPoint
      ? null
      : point.shotType ?? null,

    rally_end: serveEndedPoint
      ? null
      : point.rallyEnd ?? null,

    break_point:
      point.breakPoint ?? null,
  };
}


export async function getMatchPoints(
  matchId: number
): Promise<Point[]> {

  const response = await authFetch(
    `/matches/${matchId}/points`
  );

  return parseApiResponse<Point[]>(
    response
  );
}


export interface ServePointsWon {
  firstPercentage: number;
  secondPercentage: number;
}


export function computeServePointsWon(
  points: Point[]
): ServePointsWon {

  const wonOnServe = (point: Point) =>
    point.serve_result === "ACE" ||
    (
      point.serve_result === "IN" &&
      point.rally_outcome === "WON"
    );

  const first = points.filter(
    (point) =>
      point.serve_number === 1
  );

  const second = points.filter(
    (point) =>
      point.serve_number === 2
  );

  const pct = (
    won: number,
    total: number
  ) =>
    total > 0
      ? Math.round(
          (won / total) * 100
        )
      : 0;

  return {
    firstPercentage: pct(
      first.filter(wonOnServe).length,
      first.length
    ),

    secondPercentage: pct(
      second.filter(wonOnServe).length,
      second.length
    ),
  };
}


export async function createPoint(
  matchId: number,
  point: CreatePointData
): Promise<Point> {

  const response = await authFetch(
    `/matches/${matchId}/points`,
    {
      method: "POST",
      body: JSON.stringify(point),
    }
  );

  return parseApiResponse<Point>(
    response
  );
}


export async function deletePoint(
  pointId: number
): Promise<void> {

  const response = await authFetch(
    `/points/${pointId}`,
    {
      method: "DELETE",
    }
  );

  await parseApiResponse<{
    message: string;
  }>(response);
}