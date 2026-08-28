from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.schemas.player import PlayerCreate
from app.services import player_service


router = APIRouter(
    prefix="/players",
    tags=["Players"]
)


@router.get("")
def get_players(
    db: Session = Depends(get_db)
):
    return player_service.get_players(db)


@router.post("")
def create_player(
    player: PlayerCreate,
    db: Session = Depends(get_db)
):
    return player_service.create_player(
        db,
        player
    )


@router.get("/{player_id}")
def get_player(
    player_id: int,
    db: Session = Depends(get_db)
):
    return player_service.get_player(
        db,
        player_id
    )


@router.put("/{player_id}")
def update_player(
    player_id: int,
    player: PlayerCreate,
    db: Session = Depends(get_db)
):
    return player_service.update_player(
        db,
        player_id,
        player
    )


@router.delete("/{player_id}")
def delete_player(
    player_id: int,
    db: Session = Depends(get_db)
):
    return player_service.delete_player(
        db,
        player_id
    )