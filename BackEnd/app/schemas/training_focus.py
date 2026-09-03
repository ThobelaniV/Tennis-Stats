from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class TrainingFocusCreate(BaseModel):
    player_id: int = Field(gt=0)

    match_id: int | None = Field(
        default=None,
        gt=0
    )

    title: str = Field(
        min_length=1,
        max_length=200
    )

    description: str | None = Field(
        default=None,
        max_length=2000
    )

    @field_validator(
        "title",
        "description",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value


class TrainingFocusUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=200
    )

    description: str | None = Field(
        default=None,
        max_length=2000
    )

    completed: bool | None = None

    @field_validator(
        "title",
        "description",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value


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