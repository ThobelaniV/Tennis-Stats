from pydantic import BaseModel, ConfigDict


class MatchCreate(BaseModel):
    player_id: int
    opponent_name: str
    match_type: str
    court_surface: str


class MatchResponse(BaseModel):
    id: int
    player_id: int
    opponent_name: str
    match_type: str
    court_surface: str

    model_config = ConfigDict(
        from_attributes=True
    )