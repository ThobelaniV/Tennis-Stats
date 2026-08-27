from pydantic import BaseModel


class MatchCreate(BaseModel):
    player_id: int
    opponent_name: str
    match_type: str
    court_surface: str