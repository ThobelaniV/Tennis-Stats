from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import player_repository
from app.schemas.player import PlayerCreate


def get_players(db: Session):
    return player_repository.get_all_players(db)


def get_player(
    db: Session,
    player_id: int
):
    player = player_repository.get_player_by_id(
        db,
        player_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return player


def create_player(
    db: Session,
    player: PlayerCreate
):
    player_data = {
        "first_name": player.first_name,
        "last_name": player.last_name,
        "age": player.age,
    }

    return player_repository.create_player(
        db,
        player_data
    )


def update_player(
    db: Session,
    player_id: int,
    player: PlayerCreate
):
    player_data = {
        "first_name": player.first_name,
        "last_name": player.last_name,
        "age": player.age,
    }

    updated_player = player_repository.update_player(
        db,
        player_id,
        player_data
    )

    if updated_player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return updated_player


def delete_player(
    db: Session,
    player_id: int
):
    deleted = player_repository.delete_player(
        db,
        player_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return {
        "message": "Player deleted successfully"
    }