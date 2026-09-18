from fastapi import (
    APIRouter,
    Depends,
    status,
)
from sqlalchemy.orm import Session

from app.config.auth import get_current_user
from app.config.database import get_db
from app.models.user import User
from app.schemas.opponent import (
    OpponentCreate,
    OpponentHistoryResponse,
    OpponentResponse,
    OpponentUpdate,
)
from app.services import opponent_service


router = APIRouter(
    prefix="/opponents",
    tags=["Opponents"]
)


@router.get(
    "",
    response_model=list[OpponentResponse]
)
def get_opponents(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    return opponent_service.get_opponents(
        db,
        current_user.id
    )


@router.post(
    "",
    response_model=OpponentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_opponent(
    opponent: OpponentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    return opponent_service.create_opponent(
        db,
        opponent,
        current_user.id
    )


@router.get(
    "/{opponent_id}",
    response_model=OpponentResponse
)
def get_opponent(
    opponent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    return opponent_service.get_opponent(
        db,
        opponent_id,
        current_user.id
    )


@router.get(
    "/{opponent_id}/history",
    response_model=OpponentHistoryResponse
)
def get_opponent_history(
    opponent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    return (
        opponent_service.get_opponent_history(
            db,
            opponent_id,
            current_user.id
        )
    )


@router.put(
    "/{opponent_id}",
    response_model=OpponentResponse
)
def update_opponent(
    opponent_id: int,
    opponent: OpponentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    return opponent_service.update_opponent(
        db,
        opponent_id,
        opponent,
        current_user.id
    )


@router.delete(
    "/{opponent_id}"
)
def delete_opponent(
    opponent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    return opponent_service.delete_opponent(
        db,
        opponent_id,
        current_user.id
    )