from fastapi import (
    APIRouter,
    Depends,
    status,
)

from sqlalchemy.orm import Session

from app.config.auth import get_current_user
from app.config.database import get_db

from app.models.user import User

from app.schemas.auth import (
    TokenResponse,
    UserLogin,
    UserResponse,
    UserSignup,
)

from app.services import auth_service


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post(
    "/signup",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(
    signup_data: UserSignup,
    db: Session = Depends(
        get_db
    ),
):
    return auth_service.signup(
        db,
        signup_data,
    )


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    login_data: UserLogin,
    db: Session = Depends(
        get_db
    ),
):
    return auth_service.login(
        db,
        login_data,
    )


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(
        get_current_user
    ),
):
    return current_user