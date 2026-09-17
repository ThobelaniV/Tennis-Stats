from sqlalchemy.orm import Session

from app.models.player import Player
from app.models.training_focus import TrainingFocus


def get_all(
    db: Session,
    user_id: int
):
    return (
        db.query(TrainingFocus)
        .join(
            Player,
            TrainingFocus.player_id == Player.id
        )
        .filter(Player.user_id == user_id)
        .all()
    )


def get_by_id(
    db: Session,
    focus_id: int,
    user_id: int
):
    return (
        db.query(TrainingFocus)
        .join(
            Player,
            TrainingFocus.player_id == Player.id
        )
        .filter(
            TrainingFocus.id == focus_id,
            Player.user_id == user_id
        )
        .first()
    )


def get_by_player(
    db: Session,
    player_id: int,
    user_id: int
):
    return (
        db.query(TrainingFocus)
        .join(
            Player,
            TrainingFocus.player_id == Player.id
        )
        .filter(
            TrainingFocus.player_id == player_id,
            Player.user_id == user_id
        )
        .all()
    )


def create(
    db: Session,
    focus_data: dict
):
    focus = TrainingFocus(
        **focus_data
    )

    db.add(focus)
    db.commit()
    db.refresh(focus)

    return focus


def update(
    db: Session,
    focus_id: int,
    user_id: int,
    focus_data: dict
):
    focus = get_by_id(
        db,
        focus_id,
        user_id
    )

    if focus is None:
        return None

    for key, value in focus_data.items():
        setattr(
            focus,
            key,
            value
        )

    db.commit()
    db.refresh(focus)

    return focus


def delete(
    db: Session,
    focus_id: int,
    user_id: int
):
    focus = get_by_id(
        db,
        focus_id,
        user_id
    )

    if focus is None:
        return False

    db.delete(focus)
    db.commit()

    return True