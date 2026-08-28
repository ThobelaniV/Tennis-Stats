from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    player_repository,
)
from app.schemas.match import MatchCreate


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

    match_data = {
        "player_id": match.player_id,
        "opponent_name": match.opponent_name,
        "match_type": match.match_type,
        "court_surface": match.court_surface,
        "match_date": match.match_date,
        "status": match.status.value,
    }

    return match_repository.create_match(
        db,
        match_data
    )


def update_match(
    db: Session,
    match_id: int,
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

    match_data = {
        "player_id": match.player_id,
        "opponent_name": match.opponent_name,
        "match_type": match.match_type,
        "court_surface": match.court_surface,
        "match_date": match.match_date,
        "status": match.status.value,
    }

    updated_match = (
        match_repository.update_match(
            db,
            match_id,
            match_data
        )
    )

    if updated_match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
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