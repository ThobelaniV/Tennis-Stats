from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class ServeOutcome(str, Enum):
    FIRST_SERVE = "FIRST_SERVE"
    SECOND_SERVE = "SECOND_SERVE"
    ACE = "ACE"
    DOUBLE_FAULT = "DOUBLE_FAULT"


class RallyOutcome(str, Enum):
    WON = "WON"
    LOST = "LOST"


class PointCreate(BaseModel):
    serve_outcome: ServeOutcome
    rally_outcome: RallyOutcome | None = None
    rally_length: int | None = Field(
        default=None,
        ge=1
    )


class PointResponse(BaseModel):
    id: int
    match_id: int
    serve_outcome: str
    rally_outcome: str | None
    rally_length: int | None

    model_config = ConfigDict(
        from_attributes=True
    )