from pydantic import BaseModel, ConfigDict


class PlayerCreate(BaseModel):
    first_name: str
    last_name: str
    age: int
    handedness: str | None = None
    sex: str | None = None
    height: int | None = None
    photo: str | None = None


class PlayerUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    age: int | None = None
    handedness: str | None = None
    sex: str | None = None
    height: int | None = None
    photo: str | None = None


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