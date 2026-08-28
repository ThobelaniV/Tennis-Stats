from fastapi import HTTPException

from app.repositories import match_repository
from app.schemas.match import MatchCreate


def get_matches():
    return match_repository.get_all_matches()


def get_match(match_id: int):
    match = match_repository.get_match_by_id(match_id)

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return match


def create_match(match: MatchCreate):
    match_data = {
        "player_id": match.player_id,
        "opponent_name": match.opponent_name,
        "match_type": match.match_type,
        "court_surface": match.court_surface,
    }

    return match_repository.create_match(match_data)


def update_match(match_id: int, match: MatchCreate):
    match_data = {
        "player_id": match.player_id,
        "opponent_name": match.opponent_name,
        "match_type": match.match_type,
        "court_surface": match.court_surface,
    }

    updated_match = match_repository.update_match(
        match_id,
        match_data
    )

    if updated_match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return updated_match


def delete_match(match_id: int):
    deleted = match_repository.delete_match(match_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return {
        "message": "Match deleted successfully"
    }