from fastapi import APIRouter

from app.schemas.player import PlayerCreate
from app.services import player_service


router = APIRouter(
    prefix="/players",
    tags=["Players"]
)


@router.get("")
def get_players():
    return player_service.get_players()


@router.post("")
def create_player(player: PlayerCreate):
    return player_service.create_player(player)


@router.get("/{player_id}")
def get_player(player_id: int):
    return player_service.get_player(player_id)


@router.put("/{player_id}")
def update_player(
    player_id: int,
    player: PlayerCreate
):
    return player_service.update_player(
        player_id,
        player
    )


@router.delete("/{player_id}")
def delete_player(player_id: int):
    return player_service.delete_player(player_id)