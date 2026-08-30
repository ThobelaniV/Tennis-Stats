from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    point_repository,
)
from app.schemas.point import PointCreate


def get_points(db: Session):
    return point_repository.get_all_points(db)


def get_point(
    db: Session,
    point_id: int
):
    point = point_repository.get_point_by_id(
        db,
        point_id
    )

    if point is None:
        raise HTTPException(
            status_code=404,
            detail="Point not found"
        )

    return point


def get_match_points(
    db: Session,
    match_id: int
):
    match = match_repository.get_match_by_id(
        db,
        match_id
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return point_repository.get_points_by_match(
        db,
        match_id
    )


def create_point(
    db: Session,
    match_id: int,
    point: PointCreate
):
    match = match_repository.get_match_by_id(
        db,
        match_id
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    point_data = {
        "serve_number": point.serve_number.value,
        "serve_result": point.serve_result.value,

        "rally_outcome": (
            point.rally_outcome.value
            if point.rally_outcome
            else None
        ),

        "rally_length": point.rally_length,
    }

    return point_repository.create_point(
        db,
        match_id,
        point_data
    )


def delete_point(
    db: Session,
    point_id: int
):
    point = point_repository.get_point_by_id(
        db,
        point_id
    )

    if point is None:
        raise HTTPException(
            status_code=404,
            detail="Point not found"
        )

    deleted = point_repository.delete_point(
        db,
        point_id
    )

    if not deleted:
        raise HTTPException(
            status_code=500,
            detail="Could not delete point"
        )

    return {
        "message": "Point deleted successfully"
    }