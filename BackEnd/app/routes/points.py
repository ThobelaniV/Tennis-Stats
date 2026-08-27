from fastapi import APIRouter, HTTPException

from app.schemas.point import PointCreate


router = APIRouter()

points = []


@router.get("/points")
def get_points():
    return points


@router.get("/points/{point_id}")
def get_point(point_id: int):
    for point in points:
        if point["id"] == point_id:
            return point

    raise HTTPException(
        status_code=404,
        detail="Point not found"
    )


@router.get("/matches/{match_id}/points")
def get_match_points(match_id: int):
    match_points = []

    for point in points:
        if point["match_id"] == match_id:
            match_points.append(point)

    return match_points


@router.post("/matches/{match_id}/points")
def create_point(match_id: int, point: PointCreate):
    new_point = {
        "id": len(points) + 1,
        "match_id": match_id,
        "serve_outcome": point.serve_outcome,
        "rally_outcome": point.rally_outcome,
        "rally_length": point.rally_length,
    }

    points.append(new_point)

    return new_point