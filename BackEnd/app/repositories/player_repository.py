from sqlalchemy.orm import Session

from app.models.player import Player


def get_all_players(
    db: Session,
    user_id: int
):
    return (
        db.query(Player)
        .filter(Player.user_id == user_id)
        .all()
    )


def get_player_by_id(
    db: Session,
    player_id: int,
    user_id: int
):
    return (
        db.query(Player)
        .filter(
            Player.id == player_id,
            Player.user_id == user_id
        )
        .first()
    )


def create_player(
    db: Session,
    player_data: dict,
    user_id: int
):
    player = Player(
        **player_data,
        user_id=user_id
    )

    db.add(player)
    db.commit()
    db.refresh(player)

    return player


def update_player(
    db: Session,
    player_id: int,
    user_id: int,
    player_data: dict
):
    player = get_player_by_id(
        db,
        player_id,
        user_id
    )

    if player is None:
        return None

    for key, value in player_data.items():
        setattr(player, key, value)

    db.commit()
    db.refresh(player)

    return player


def delete_player(
    db: Session,
    player_id: int,
    user_id: int
):
    player = get_player_by_id(
        db,
        player_id,
        user_id
    )

    if player is None:
        return False

    db.delete(player)
    db.commit()

    return True