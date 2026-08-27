from pydantic import BaseModel


class PointCreate(BaseModel):
    serve_outcome: str
    rally_outcome: str | None = None
    rally_length: int | None = None