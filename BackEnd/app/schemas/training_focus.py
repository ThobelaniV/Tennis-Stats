from datetime import datetime

from pydantic import BaseModel, ConfigDict


class TrainingFocusCreate(BaseModel):
    player_id: int
    match_id: int | None = None
    title: str
    description: str | None = None


class TrainingFocusUpdate(BaseModel):
    title: str
    description: str | None = None
    completed: bool


class TrainingFocusResponse(BaseModel):
    id: int

    player_id: int
    match_id: int | None

    title: str
    description: str | None

    completed: bool

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )