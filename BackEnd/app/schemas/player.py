from pydantic import BaseModel, ConfigDict


class PlayerCreate(BaseModel):
    first_name: str
    last_name: str
    age: int


class PlayerResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    age: int

    model_config = ConfigDict(
        from_attributes=True
    )