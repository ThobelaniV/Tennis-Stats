from pydantic import BaseModel


class PlayerCreate(BaseModel):
    first_name: str
    last_name: str
    age: int