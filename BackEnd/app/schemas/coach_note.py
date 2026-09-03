from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class CoachNoteCreate(BaseModel):
    player_id: int = Field(gt=0)

    match_id: int | None = Field(
        default=None,
        gt=0
    )

    note: str = Field(
        min_length=1,
        max_length=5000
    )

    category: str | None = Field(
        default=None,
        max_length=100
    )

    @field_validator(
        "note",
        "category",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value


class CoachNoteUpdate(BaseModel):
    note: str | None = Field(
        default=None,
        min_length=1,
        max_length=5000
    )

    category: str | None = Field(
        default=None,
        max_length=100
    )

    @field_validator(
        "note",
        "category",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value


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