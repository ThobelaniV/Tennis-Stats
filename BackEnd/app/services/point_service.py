from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import match_repository, point_repository
from app.schemas.point import PointCreate


def require_match(db: Session, match_id: int, user_id: int):
    match = match_repository.get_match_by_id(db, match_id, user_id)
    if match is None:
        raise HTTPException(status_code=404, detail="Match not found")
    return match


def get_points(db: Session, user_id: int):
    return point_repository.get_all_points(db, user_id)


def get_point(db: Session, point_id: int, user_id: int):
    point = point_repository.get_point_by_id(db, point_id, user_id)
    if point is None:
        raise HTTPException(status_code=404, detail="Point not found")
    return point


def get_match_points(db: Session, match_id: int, user_id: int):
    require_match(db, match_id, user_id)
    return point_repository.get_points_by_match(db, match_id, user_id)


def create_point(db: Session, match_id: int, point: PointCreate, user_id: int):
    match = require_match(db, match_id, user_id)
    if match.status == "COMPLETED":
        raise HTTPException(status_code=409, detail="Cannot record a point for a completed match")
    return point_repository.create_point(db, match_id, point.model_dump(mode="json"))


def delete_point(db: Session, point_id: int, user_id: int):
    if not point_repository.delete_point(db, point_id, user_id):
        raise HTTPException(status_code=404, detail="Point not found")
    return {"message": "Point deleted successfully"}
