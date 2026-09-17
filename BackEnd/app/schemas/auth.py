import re

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
)


class UserSignup(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=150,
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=72,
    )

    @field_validator("password")
    @classmethod
    def validate_password(cls, password: str) -> str:

        if len(password.encode("utf-8")) > 72:
            raise ValueError(
                "Password must not exceed 72 bytes"
            )

        if not re.search(r"[A-Z]", password):
            raise ValueError(
                "Password must contain at least one uppercase letter"
            )

        if not re.search(r"[a-z]", password):
            raise ValueError(
                "Password must contain at least one lowercase letter"
            )

        if not re.search(r"\d", password):
            raise ValueError(
                "Password must contain at least one number"
            )

        if not re.search(r"[^A-Za-z0-9]", password):
            raise ValueError(
                "Password must contain at least one special character"
            )

        return password


class UserLogin(BaseModel):
    email: EmailStr

    # Login should accept the password and let the authentication
    # service decide whether it matches the stored hash.
    password: str = Field(
        min_length=1,
        max_length=72,
    )

    @field_validator("password")
    @classmethod
    def validate_password_size(cls, password: str) -> str:

        if len(password.encode("utf-8")) > 72:
            raise ValueError(
                "Password must not exceed 72 bytes"
            )

        return password


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    is_active: bool

    model_config = ConfigDict(
        from_attributes=True
    )


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse