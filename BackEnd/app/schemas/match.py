from datetime import date
from enum import Enum

from pydantic import BaseModel, ConfigDict


class MatchStatus(str, Enum):
    SCHEDULED = "SCHEDULED"
    LIVE = "LIVE"
    COMPLETED = "COMPLETED"


class MatchCreate(BaseModel):
    player_id: int
    opponent_name: str
    match_type: str
    court_surface: str
    match_date: date | None = None
    status: MatchStatus = MatchStatus.SCHEDULED


class MatchResponse(BaseModel):
    id: int
    player_id: int
    opponent_name: str
    match_type: str
    court_surface: str
    match_date: date | None
    status: str

    model_config = ConfigDict(
        from_attributes=True
    )