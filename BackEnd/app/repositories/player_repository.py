from sqlalchemy.orm import Session

from app.models.player import Player


def get_all_players(db: Session):
    return db.query(Player).all()


def get_player_by_id(
    db: Session,
    player_id: int
):
    return (
        db.query(Player)
        .filter(Player.id == player_id)
        .first()
    )


def create_player(
    db: Session,
    player_data: dict
):
    player = Player(**player_data)

    db.add(player)
    db.commit()
    db.refresh(player)

    return player


def update_player(
    db: Session,
    player_id: int,
    player_data: dict
):
    player = get_player_by_id(
        db,
        player_id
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
    player_id: int
):
    player = get_player_by_id(
        db,
        player_id
    )

    if player is None:
        return False

    db.delete(player)
    db.commit()

    return True