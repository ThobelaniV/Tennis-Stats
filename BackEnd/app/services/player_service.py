from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import player_repository
from app.schemas.player import (
    PlayerCreate,
    PlayerUpdate,
)


def get_players(
    db: Session,
    user_id: int
):
    return player_repository.get_all_players(
        db,
        user_id
    )


def get_player(
    db: Session,
    player_id: int,
    user_id: int
):
    player = player_repository.get_player_by_id(
        db,
        player_id,
        user_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return player


def create_player(
    db: Session,
    player: PlayerCreate,
    user_id: int
):
    player_data = player.model_dump()

    return player_repository.create_player(
        db,
        player_data,
        user_id
    )


def update_player(
    db: Session,
    player_id: int,
    player: PlayerUpdate,
    user_id: int
):
    player_data = player.model_dump(
        exclude_unset=True
    )

    updated_player = player_repository.update_player(
        db,
        player_id,
        user_id,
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
    player_id: int,
    user_id: int
):
    deleted = player_repository.delete_player(
        db,
        player_id,
        user_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return {
        "message": "Player deleted successfully"
    }