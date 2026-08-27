from fastapi import APIRouter, HTTPException

from app.schemas.match import MatchCreate


router = APIRouter()

matches = []


@router.get("/matches")
def get_matches():
    return matches


@router.post("/matches")
def create_match(match: MatchCreate):
    new_match = {
        "id": len(matches) + 1,
        "player_id": match.player_id,
        "opponent_name": match.opponent_name,
        "match_type": match.match_type,
        "court_surface": match.court_surface,
    }

    matches.append(new_match)

    return new_match


@router.get("/matches/{match_id}")
def get_match(match_id: int):
    for match in matches:
        if match["id"] == match_id:
            return match

    raise HTTPException(
        status_code=404,
        detail="Match not found"
    )


@router.put("/matches/{match_id}")
def update_match(match_id: int, updated_match: MatchCreate):
    for match in matches:
        if match["id"] == match_id:
            match["player_id"] = updated_match.player_id
            match["opponent_name"] = updated_match.opponent_name
            match["match_type"] = updated_match.match_type
            match["court_surface"] = updated_match.court_surface

            return match

    raise HTTPException(
        status_code=404,
        detail="Match not found"
    )


@router.delete("/matches/{match_id}")
def delete_match(match_id: int):
    for match in matches:
        if match["id"] == match_id:
            matches.remove(match)

            return {
                "message": "Match deleted successfully"
            }

    raise HTTPException(
        status_code=404,
        detail="Match not found"
    )