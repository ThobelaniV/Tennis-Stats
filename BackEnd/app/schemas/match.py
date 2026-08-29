from datetime import date, datetime, time
from enum import Enum

from pydantic import BaseModel, ConfigDict


class MatchStatus(str, Enum):
    SCHEDULED = "SCHEDULED"
    LIVE = "LIVE"
    COMPLETED = "COMPLETED"


class MatchCreate(BaseModel):
    player_id: int
    opponent_name: str
    partner_name: str | None = None
    opponent_partner_name: str | None = None
    match_type: str
    court_surface: str
    location: str | None = None
    match_date: date | None = None
    played_at: datetime | None = None
    start_time: time | None = None
    best_of: int | None = None
    status: MatchStatus = MatchStatus.SCHEDULED


class MatchUpdate(BaseModel):
    player_id: int | None = None
    opponent_name: str | None = None
    partner_name: str | None = None
    opponent_partner_name: str | None = None
    match_type: str | None = None
    court_surface: str | None = None
    location: str | None = None
    match_date: date | None = None
    played_at: datetime | None = None
    start_time: time | None = None
    best_of: int | None = None
    status: MatchStatus | None = None


class MatchResponse(BaseModel):
    id: int
    player_id: int
    opponent_name: str
    partner_name: str | None = None
    opponent_partner_name: str | None = None
    match_type: str
    court_surface: str
    location: str | None = None
    match_date: date | None = None
    played_at: datetime | None = None
    start_time: time | None = None
    best_of: int | None = None
    status: str

    model_config = ConfigDict(
        from_attributes=True
    )