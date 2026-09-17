from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    player_repository,
    training_focus_repository,
)

from app.schemas.training_focus import (
    TrainingFocusCreate,
    TrainingFocusUpdate,
)


def get_all(
    db: Session,
    user_id: int
):
    return training_focus_repository.get_all(
        db,
        user_id
    )


def get_by_id(
    db: Session,
    focus_id: int,
    user_id: int
):
    focus = (
        training_focus_repository.get_by_id(
            db,
            focus_id,
            user_id
        )
    )

    if focus is None:
        raise HTTPException(
            status_code=404,
            detail="Training focus not found"
        )

    return focus


def get_player_focus(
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

    return training_focus_repository.get_by_player(
        db,
        player_id,
        user_id
    )


def create_focus(
    db: Session,
    focus: TrainingFocusCreate,
    user_id: int
):
    player = player_repository.get_player_by_id(
        db,
        focus.player_id,
        user_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    if focus.match_id is not None:

        match = match_repository.get_match_by_id(
            db,
            focus.match_id,
            user_id
        )

        if match is None:
            raise HTTPException(
                status_code=404,
                detail="Match not found"
            )

        if match.player_id != focus.player_id:
            raise HTTPException(
                status_code=400,
                detail="Match does not belong to this player"
            )

    focus_data = {
        "player_id": focus.player_id,
        "match_id": focus.match_id,
        "title": focus.title,
        "description": focus.description,
        "completed": False,
    }

    return training_focus_repository.create(
        db,
        focus_data
    )


def update_focus(
    db: Session,
    focus_id: int,
    focus: TrainingFocusUpdate,
    user_id: int
):
    existing_focus = training_focus_repository.get_by_id(
        db,
        focus_id,
        user_id
    )

    if existing_focus is None:
        raise HTTPException(
            status_code=404,
            detail="Training focus not found"
        )

    focus_data = {
        "title": focus.title,
        "description": focus.description,
        "completed": focus.completed,
    }

    updated = (
        training_focus_repository.update(
            db,
            focus_id,
            user_id,
            focus_data
        )
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Training focus not found"
        )

    return updated


def delete_focus(
    db: Session,
    focus_id: int,
    user_id: int
):
    deleted = (
        training_focus_repository.delete(
            db,
            focus_id,
            user_id
        )
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Training focus not found"
        )

    return {
        "message": "Training focus deleted successfully"
    }