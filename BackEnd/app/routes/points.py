from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.config.auth import get_current_user
from app.config.database import get_db
from app.models.user import User
from app.schemas.point import (
    PointCreate,
    PointResponse,
)
from app.services import point_service


router = APIRouter(
    tags=["Points"]
)


@router.get(
    "/points",
    response_model=list[PointResponse]
)
def get_points(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return point_service.get_points(
        db,
        current_user.id
    )


@router.get(
    "/points/{point_id}",
    response_model=PointResponse
)
def get_point(
    point_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return point_service.get_point(
        db,
        point_id,
        current_user.id
    )


@router.get(
    "/matches/{match_id}/points",
    response_model=list[PointResponse]
)
def get_match_points(
    match_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return point_service.get_match_points(
        db,
        match_id,
        current_user.id
    )


@router.post(
    "/matches/{match_id}/points",
    response_model=PointResponse,
    status_code=status.HTTP_201_CREATED
)
def create_point(
    match_id: int,
    point: PointCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return point_service.create_point(
        db,
        match_id,
        point,
        current_user.id
    )


@router.delete(
    "/points/{point_id}"
)
def delete_point(
    point_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return point_service.delete_point(
        db,
        point_id,
        current_user.id
    )