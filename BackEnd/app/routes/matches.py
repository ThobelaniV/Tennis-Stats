from fastapi import APIRouter

from app.schemas.match import MatchCreate


router = APIRouter()

matches = []

# Get all matches
@router.get("/matches")
def get_matches():
    return matches

# Create a new match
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

# Get a match by ID
@router.get("/matches/{match_id}")
def get_match(match_id: int):
    for match in matches:
        if match["id"] == match_id:
            return match

    return {"error": "Match not found"}