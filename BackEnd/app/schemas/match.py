from datetime import date, datetime, time
from enum import Enum
from typing import Any

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class MatchStatus(str, Enum):
    SCHEDULED = "SCHEDULED"
    LIVE = "LIVE"
    COMPLETED = "COMPLETED"


class MatchCreate(BaseModel):
    player_id: int = Field(gt=0)

    opponent_name: str = Field(
        min_length=1,
        max_length=100
    )

    partner_name: str | None = Field(
        default=None,
        max_length=100
    )

    opponent_partner_name: str | None = Field(
        default=None,
        max_length=100
    )

    match_type: str = Field(
        min_length=1,
        max_length=50
    )

    court_surface: str = Field(
        min_length=1,
        max_length=50
    )

    location: str | None = Field(
        default=None,
        max_length=200
    )

    match_date: date | None = None
    played_at: datetime | None = None
    start_time: time | None = None

    best_of: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    status: MatchStatus = MatchStatus.SCHEDULED

    live_state: dict[str, Any] | None = None

    @field_validator(
        "opponent_name",
        "partner_name",
        "opponent_partner_name",
        "match_type",
        "court_surface",
        "location",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value

    @field_validator("best_of")
    @classmethod
    def validate_best_of(cls, value):
        if value is not None and value not in (1, 3, 5):
            raise ValueError(
                "best_of must be 1, 3, or 5"
            )

        return value


class MatchUpdate(BaseModel):
    player_id: int | None = Field(
        default=None,
        gt=0
    )

    opponent_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    partner_name: str | None = Field(
        default=None,
        max_length=100
    )

    opponent_partner_name: str | None = Field(
        default=None,
        max_length=100
    )

    match_type: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    court_surface: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    location: str | None = Field(
        default=None,
        max_length=200
    )

    match_date: date | None = None
    played_at: datetime | None = None
    start_time: time | None = None

    best_of: int | None = Field(
        default=None,
        ge=1,
        le=5
    )

    status: MatchStatus | None = None

    live_state: dict[str, Any] | None = None

    @field_validator(
        "opponent_name",
        "partner_name",
        "opponent_partner_name",
        "match_type",
        "court_surface",
        "location",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value

    @field_validator("best_of")
    @classmethod
    def validate_best_of(cls, value):
        if value is not None and value not in (1, 3, 5):
            raise ValueError(
                "best_of must be 1, 3, or 5"
            )

        return value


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

    live_state: dict[str, Any] | None = None

    model_config = ConfigDict(
        from_attributes=True
    )