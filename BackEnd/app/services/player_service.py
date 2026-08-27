from fastapi import HTTPException

from app.repositories import player_repository
from app.schemas.player import PlayerCreate


def get_players():
    return player_repository.get_all_players()


def get_player(player_id: int):
    player = player_repository.get_player_by_id(player_id)

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return player


def create_player(player: PlayerCreate):
    player_data = {
        "first_name": player.first_name,
        "last_name": player.last_name,
        "age": player.age,
    }

    return player_repository.create_player(player_data)


def update_player(player_id: int, player: PlayerCreate):
    player_data = {
        "first_name": player.first_name,
        "last_name": player.last_name,
        "age": player.age,
    }

    updated_player = player_repository.update_player(
        player_id,
        player_data
    )

    if updated_player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return updated_player


def delete_player(player_id: int):
    deleted = player_repository.delete_player(player_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return {
        "message": "Player deleted successfully"
    }