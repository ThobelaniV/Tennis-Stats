from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


class ServeNumber(int, Enum):
    FIRST = 1
    SECOND = 2


class ServeResult(str, Enum):
    IN = "IN"
    ACE = "ACE"
    DOUBLE_FAULT = "DOUBLE_FAULT"


class RallyOutcome(str, Enum):
    WON = "WON"
    LOST = "LOST"


class PointCreate(BaseModel):
    serve_number: ServeNumber

    serve_result: ServeResult

    rally_outcome: RallyOutcome | None = None

    rally_length: int | None = Field(
        default=None,
        ge=1
    )

    @model_validator(mode="after")
    def validate_point(self):

        # A double fault can only happen
        # on the second serve.
        if (
            self.serve_result == ServeResult.DOUBLE_FAULT
            and self.serve_number != ServeNumber.SECOND
        ):
            raise ValueError(
                "A double fault must occur on the second serve"
            )

        # Aces and double faults end the point
        # immediately, so there is no rally.
        if self.serve_result in [
            ServeResult.ACE,
            ServeResult.DOUBLE_FAULT,
        ]:
            if (
                self.rally_outcome is not None
                or self.rally_length is not None
            ):
                raise ValueError(
                    "Aces and double faults cannot have rally data"
                )

        # A normal serve-in point must contain
        # the rally result and rally length.
        if self.serve_result == ServeResult.IN:

            if self.rally_outcome is None:
                raise ValueError(
                    "Rally outcome is required when serve result is IN"
                )

            if self.rally_length is None:
                raise ValueError(
                    "Rally length is required when serve result is IN"
                )

        return self


class PointResponse(BaseModel):
    id: int = Field(gt=0)
    match_id: int = Field(gt=0)

    serve_number: int
    serve_result: str

    rally_outcome: str | None
    rally_length: int | None

    model_config = ConfigDict(
        from_attributes=True
    )