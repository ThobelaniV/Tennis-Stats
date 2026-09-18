from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    opponent_repository,
)
from app.schemas.opponent import (
    OpponentCreate,
    OpponentUpdate,
)


def get_opponents(
    db: Session,
    user_id: int
):
    return opponent_repository.get_all_opponents(
        db,
        user_id
    )


def get_opponent(
    db: Session,
    opponent_id: int,
    user_id: int
):
    opponent = (
        opponent_repository.get_opponent_by_id(
            db,
            opponent_id,
            user_id
        )
    )

    if opponent is None:
        raise HTTPException(
            status_code=404,
            detail="Opponent not found"
        )

    return opponent


def create_opponent(
    db: Session,
    opponent: OpponentCreate,
    user_id: int
):
    existing = (
        opponent_repository.get_opponent_by_name(
            db,
            opponent.name,
            user_id
        )
    )

    if existing is not None:
        return existing

    return opponent_repository.create_opponent(
        db,
        opponent.model_dump(),
        user_id
    )


def update_opponent(
    db: Session,
    opponent_id: int,
    opponent: OpponentUpdate,
    user_id: int
):
    existing = get_opponent(
        db,
        opponent_id,
        user_id
    )

    data = opponent.model_dump(
        exclude_unset=True
    )

    if "name" in data:
        duplicate = (
            opponent_repository.get_opponent_by_name(
                db,
                data["name"],
                user_id
            )
        )

        if (
            duplicate is not None
            and duplicate.id != existing.id
        ):
            raise HTTPException(
                status_code=409,
                detail="Opponent already exists"
            )

    updated = (
        opponent_repository.update_opponent(
            db,
            opponent_id,
            user_id,
            data
        )
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Opponent not found"
        )

    return updated


def delete_opponent(
    db: Session,
    opponent_id: int,
    user_id: int
):
    deleted = (
        opponent_repository.delete_opponent(
            db,
            opponent_id,
            user_id
        )
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Opponent not found"
        )

    return {
        "message":
            "Opponent deleted successfully"
    }


def get_opponent_history(
    db: Session,
    opponent_id: int,
    user_id: int
):
    opponent = get_opponent(
        db,
        opponent_id,
        user_id
    )

    matches = (
        opponent_repository.get_opponent_matches(
            db,
            opponent_id,
            user_id
        )
    )

    history = []

    for match in matches:
        history.append(
            {
                "id": match.id,
                "player_id": match.player_id,
                "opponent_name":
                    match.opponent_name,
                "match_type":
                    match.match_type,
                "court_surface":
                    match.court_surface,
                "location":
                    match.location,
                "match_date": (
                    match.match_date.isoformat()
                    if match.match_date
                    else None
                ),
                "status":
                    match.status,
            }
        )

    return {
        "opponent": opponent,
        "total_matches": len(matches),
        "matches": history,
    }