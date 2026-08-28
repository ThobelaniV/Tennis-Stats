from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CoachNoteCreate(BaseModel):
    player_id: int
    match_id: int | None = None
    note: str
    category: str | None = None


class CoachNoteResponse(BaseModel):
    id: int
    player_id: int
    match_id: int | None

    note: str
    category: str | None

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )