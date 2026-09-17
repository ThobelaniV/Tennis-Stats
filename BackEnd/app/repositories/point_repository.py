from sqlalchemy.orm import Session

from app.models.match import Match
from app.models.player import Player
from app.models.point import Point


def get_all_points(
    db: Session,
    user_id: int
):
    return (
        db.query(Point)
        .join(Match, Point.match_id == Match.id)
        .join(Player, Match.player_id == Player.id)
        .filter(Player.user_id == user_id)
        .all()
    )


def get_point_by_id(
    db: Session,
    point_id: int,
    user_id: int
):
    return (
        db.query(Point)
        .join(Match, Point.match_id == Match.id)
        .join(Player, Match.player_id == Player.id)
        .filter(
            Point.id == point_id,
            Player.user_id == user_id
        )
        .first()
    )


def get_points_by_match(
    db: Session,
    match_id: int,
    user_id: int
):
    return (
        db.query(Point)
        .join(Match, Point.match_id == Match.id)
        .join(Player, Match.player_id == Player.id)
        .filter(
            Point.match_id == match_id,
            Player.user_id == user_id
        )
        .all()
    )


def create_point(
    db: Session,
    match_id: int,
    point_data: dict
):
    point = Point(
        match_id=match_id,
        **point_data
    )

    db.add(point)
    db.commit()
    db.refresh(point)

    return point


def delete_point(
    db: Session,
    point_id: int,
    user_id: int
):
    point = get_point_by_id(
        db,
        point_id,
        user_id
    )

    if point is None:
        return False

    db.delete(point)
    db.commit()

    return True