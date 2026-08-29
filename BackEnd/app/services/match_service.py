from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    player_repository,
)
from app.schemas.match import (
    MatchCreate,
    MatchUpdate,
)


def get_matches(db: Session):
    return match_repository.get_all_matches(
        db
    )


def get_match(
    db: Session,
    match_id: int
):
    match = match_repository.get_match_by_id(
        db,
        match_id
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return match


def create_match(
    db: Session,
    match: MatchCreate
):
    player = player_repository.get_player_by_id(
        db,
        match.player_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    match_data = match.model_dump()

    match_data["status"] = match.status.value

    return match_repository.create_match(
        db,
        match_data
    )


def update_match(
    db: Session,
    match_id: int,
    match: MatchUpdate
):
    existing_match = match_repository.get_match_by_id(
        db,
        match_id
    )

    if existing_match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    match_data = match.model_dump(
        exclude_unset=True
    )

    if "player_id" in match_data:
        player = player_repository.get_player_by_id(
            db,
            match_data["player_id"]
        )

        if player is None:
            raise HTTPException(
                status_code=404,
                detail="Player not found"
            )

    if (
        "status" in match_data
        and match_data["status"] is not None
    ):
        match_data["status"] = match_data["status"].value

    updated_match = match_repository.update_match(
        db,
        match_id,
        match_data
    )

    return updated_match


def delete_match(
    db: Session,
    match_id: int
):
    deleted = match_repository.delete_match(
        db,
        match_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return {
        "message": "Match deleted successfully"
    }