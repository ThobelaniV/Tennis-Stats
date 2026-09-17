from sqlalchemy.orm import Session

from app.models.match import Match
from app.models.player import Player


def get_all_matches(
    db: Session,
    user_id: int
):
    return (
        db.query(Match)
        .join(Player, Match.player_id == Player.id)
        .filter(Player.user_id == user_id)
        .all()
    )


def get_match_by_id(
    db: Session,
    match_id: int,
    user_id: int
):
    return (
        db.query(Match)
        .join(Player, Match.player_id == Player.id)
        .filter(
            Match.id == match_id,
            Player.user_id == user_id
        )
        .first()
    )


def get_matches_by_player(
    db: Session,
    player_id: int,
    user_id: int
):
    return (
        db.query(Match)
        .join(Player, Match.player_id == Player.id)
        .filter(
            Match.player_id == player_id,
            Player.user_id == user_id
        )
        .all()
    )


def create_match(
    db: Session,
    match_data: dict
):
    match = Match(**match_data)

    db.add(match)
    db.commit()
    db.refresh(match)

    return match


def update_match(
    db: Session,
    match_id: int,
    user_id: int,
    match_data: dict
):
    match = get_match_by_id(
        db,
        match_id,
        user_id
    )

    if match is None:
        return None

    for key, value in match_data.items():
        setattr(match, key, value)

    db.commit()
    db.refresh(match)

    return match


def delete_match(
    db: Session,
    match_id: int,
    user_id: int
):
    match = get_match_by_id(
        db,
        match_id,
        user_id
    )

    if match is None:
        return False

    db.delete(match)
    db.commit()

    return True