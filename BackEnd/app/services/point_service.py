from fastapi import HTTPException

from app.repositories import point_repository
from app.schemas.point import PointCreate


def get_points():
    return point_repository.get_all_points()


def get_point(point_id: int):
    point = point_repository.get_point_by_id(point_id)

    if point is None:
        raise HTTPException(
            status_code=404,
            detail="Point not found"
        )

    return point


def get_match_points(match_id: int):
    return point_repository.get_points_by_match(match_id)


def create_point(
    match_id: int,
    point: PointCreate
):
    point_data = {
        "serve_outcome": point.serve_outcome,
        "rally_outcome": point.rally_outcome,
        "rally_length": point.rally_length,
    }

    return point_repository.create_point(
        match_id,
        point_data
    )