from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class OpponentCreate(BaseModel):
    name: str = Field(
        min_length=1,
        max_length=150
    )

    handedness: str | None = Field(
        default=None,
        max_length=20
    )

    notes: str | None = Field(
        default=None,
        max_length=2000
    )

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError(
                "Opponent name cannot be empty"
            )

        return value


class OpponentUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150
    )

    handedness: str | None = Field(
        default=None,
        max_length=20
    )

    notes: str | None = Field(
        default=None,
        max_length=2000
    )

    @field_validator("name")
    @classmethod
    def clean_name(
        cls,
        value: str | None
    ) -> str | None:
        if value is None:
            return None

        value = value.strip()

        if not value:
            raise ValueError(
                "Opponent name cannot be empty"
            )

        return value


class OpponentResponse(BaseModel):
    id: int
    name: str
    handedness: str | None
    notes: str | None

    model_config = ConfigDict(
        from_attributes=True
    )


class OpponentHistoryMatch(BaseModel):
    id: int
    player_id: int
    opponent_name: str
    match_type: str
    court_surface: str
    location: str | None
    match_date: str | None
    status: str


class OpponentHistoryResponse(BaseModel):
    opponent: OpponentResponse
    total_matches: int
    matches: list[OpponentHistoryMatch]