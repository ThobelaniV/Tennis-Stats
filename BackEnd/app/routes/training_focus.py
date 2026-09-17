from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.config.auth import get_current_user
from app.config.database import get_db
from app.models.user import User
from app.schemas.training_focus import (
    TrainingFocusCreate,
    TrainingFocusUpdate,
    TrainingFocusResponse,
)
from app.services import training_focus_service


router = APIRouter(
    tags=["Training Focus"]
)


@router.get(
    "/training-focus",
    response_model=list[TrainingFocusResponse]
)
def get_all_training_focus(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return training_focus_service.get_all(
        db,
        current_user.id
    )


@router.get(
    "/training-focus/{focus_id}",
    response_model=TrainingFocusResponse
)
def get_training_focus(
    focus_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return training_focus_service.get_by_id(
        db,
        focus_id,
        current_user.id
    )


@router.get(
    "/players/{player_id}/training-focus",
    response_model=list[TrainingFocusResponse]
)
def get_player_training_focus(
    player_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return training_focus_service.get_player_focus(
        db,
        player_id,
        current_user.id
    )


@router.post(
    "/training-focus",
    response_model=TrainingFocusResponse,
    status_code=status.HTTP_201_CREATED
)
def create_training_focus(
    focus: TrainingFocusCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return training_focus_service.create_focus(
        db,
        focus,
        current_user.id
    )


@router.put(
    "/training-focus/{focus_id}",
    response_model=TrainingFocusResponse
)
def update_training_focus(
    focus_id: int,
    focus: TrainingFocusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return training_focus_service.update_focus(
        db,
        focus_id,
        focus,
        current_user.id
    )


@router.delete(
    "/training-focus/{focus_id}"
)
def delete_training_focus(
    focus_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return training_focus_service.delete_focus(
        db,
        focus_id,
        current_user.id
    )