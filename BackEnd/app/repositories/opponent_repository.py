from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.match import Match
from app.models.opponent import Opponent


def get_all_opponents(
    db: Session,
    user_id: int
):
    return (
        db.query(Opponent)
        .filter(
            Opponent.user_id == user_id
        )
        .order_by(Opponent.name.asc())
        .all()
    )


def get_opponent_by_id(
    db: Session,
    opponent_id: int,
    user_id: int
):
    return (
        db.query(Opponent)
        .filter(
            Opponent.id == opponent_id,
            Opponent.user_id == user_id
        )
        .first()
    )


def get_opponent_by_name(
    db: Session,
    name: str,
    user_id: int
):
    return (
        db.query(Opponent)
        .filter(
            Opponent.user_id == user_id,
            func.lower(Opponent.name)
            == name.strip().lower()
        )
        .first()
    )


def create_opponent(
    db: Session,
    opponent_data: dict,
    user_id: int
):
    opponent = Opponent(
        **opponent_data,
        user_id=user_id
    )

    db.add(opponent)
    db.commit()
    db.refresh(opponent)

    return opponent


def update_opponent(
    db: Session,
    opponent_id: int,
    user_id: int,
    opponent_data: dict
):
    opponent = get_opponent_by_id(
        db,
        opponent_id,
        user_id
    )

    if opponent is None:
        return None

    for key, value in opponent_data.items():
        setattr(
            opponent,
            key,
            value
        )

    db.commit()
    db.refresh(opponent)

    return opponent


def delete_opponent(
    db: Session,
    opponent_id: int,
    user_id: int
):
    opponent = get_opponent_by_id(
        db,
        opponent_id,
        user_id
    )

    if opponent is None:
        return False

    # Keep old matches, but remove their link
    # to this cached opponent.
    (
        db.query(Match)
        .filter(
            Match.opponent_id == opponent.id
        )
        .update(
            {
                Match.opponent_id: None
            },
            synchronize_session=False
        )
    )

    db.delete(opponent)
    db.commit()

    return True


def get_opponent_matches(
    db: Session,
    opponent_id: int,
    user_id: int
):
    return (
        db.query(Match)
        .join(
            Opponent,
            Match.opponent_id == Opponent.id
        )
        .filter(
            Match.opponent_id == opponent_id,
            Opponent.user_id == user_id
        )
        .order_by(
            Match.match_date.desc(),
            Match.id.desc()
        )
        .all()
    )