from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.config.auth import get_current_user
from app.config.database import get_db
from app.models.user import User

from app.schemas.player import (
    PlayerCreate,
    PlayerUpdate,
    PlayerResponse,
)

from app.services import player_service


router = APIRouter(
    prefix="/players",
    tags=["Players"]
)


@router.get(
    "",
    response_model=list[PlayerResponse]
)
def get_players(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return player_service.get_players(
        db,
        current_user.id
    )


@router.post(
    "",
    response_model=PlayerResponse,
    status_code=status.HTTP_201_CREATED
)
def create_player(
    player: PlayerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return player_service.create_player(
        db,
        player,
        current_user.id
    )


@router.get(
    "/{player_id}",
    response_model=PlayerResponse
)
def get_player(
    player_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return player_service.get_player(
        db,
        player_id,
        current_user.id
    )


@router.put(
    "/{player_id}",
    response_model=PlayerResponse
)
def update_player(
    player_id: int,
    player: PlayerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return player_service.update_player(
        db,
        player_id,
        player,
        current_user.id
    )


@router.delete(
    "/{player_id}"
)
def delete_player(
    player_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return player_service.delete_player(
        db,
        player_id,
        current_user.id
    )