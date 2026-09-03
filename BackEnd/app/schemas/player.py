from pydantic import BaseModel, ConfigDict, Field, field_validator


class PlayerCreate(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)

    age: int = Field(
        ge=1,
        le=120
    )

    handedness: str | None = Field(
        default=None,
        max_length=20
    )

    sex: str | None = Field(
        default=None,
        max_length=30
    )

    height: int | None = Field(
        default=None,
        ge=50,
        le=300
    )

    photo: str | None = None

    @field_validator(
        "first_name",
        "last_name",
        "handedness",
        "sex",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value


class PlayerUpdate(BaseModel):
    first_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    last_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    age: int | None = Field(
        default=None,
        ge=1,
        le=120
    )

    handedness: str | None = Field(
        default=None,
        max_length=20
    )

    sex: str | None = Field(
        default=None,
        max_length=30
    )

    height: int | None = Field(
        default=None,
        ge=50,
        le=300
    )

    photo: str | None = None

    @field_validator(
        "first_name",
        "last_name",
        "handedness",
        "sex",
        mode="before"
    )
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()

        return value


class PlayerResponse(BaseModel):
    id: int

    first_name: str
    last_name: str
    age: int

    handedness: str | None = None
    sex: str | None = None
    height: int | None = None
    photo: str | None = None

    model_config = ConfigDict(
        from_attributes=True
    )