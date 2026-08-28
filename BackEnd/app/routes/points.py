from fastapi import APIRouter

from app.schemas.point import PointCreate
from app.services import point_service


router = APIRouter(
    tags=["Points"]
)


@router.get("/points")
def get_points():
    return point_service.get_points()


@router.get("/points/{point_id}")
def get_point(point_id: int):
    return point_service.get_point(point_id)


@router.get("/matches/{match_id}/points")
def get_match_points(match_id: int):
    return point_service.get_match_points(match_id)


@router.post("/matches/{match_id}/points")
def create_point(
    match_id: int,
    point: PointCreate
):
    return point_service.create_point(
        match_id,
        point
    )