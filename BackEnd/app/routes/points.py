from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.schemas.point import PointCreate
from app.services import point_service


router = APIRouter(
    tags=["Points"]
)


@router.get("/points")
def get_points(
    db: Session = Depends(get_db)
):
    return point_service.get_points(db)


@router.get("/points/{point_id}")
def get_point(
    point_id: int,
    db: Session = Depends(get_db)
):
    return point_service.get_point(
        db,
        point_id
    )


@router.get("/matches/{match_id}/points")
def get_match_points(
    match_id: int,
    db: Session = Depends(get_db)
):
    return point_service.get_match_points(
        db,
        match_id
    )


@router.post("/matches/{match_id}/points")
def create_point(
    match_id: int,
    point: PointCreate,
    db: Session = Depends(get_db)
):
    return point_service.create_point(
        db,
        match_id,
        point
    )