from fastapi import HTTPException, status

from sqlalchemy.orm import Session

from app.config.auth import (
    create_access_token,
    hash_password,
    verify_password,
)

from app.repositories import user_repository

from app.schemas.auth import (
    UserLogin,
    UserSignup,
)


def signup(
    db: Session,
    signup_data: UserSignup,
):

    email = (
        signup_data.email
        .strip()
        .lower()
    )

    existing_user = (
        user_repository.get_user_by_email(
            db,
            email,
        )
    )

    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = user_repository.create_user(
        db,
        {
            "name": signup_data.name.strip(),
            "email": email,
            "hashed_password": hash_password(
                signup_data.password
            ),
            "is_active": True,
        },
    )

    access_token = create_access_token(
        user.id
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


def login(
    db: Session,
    login_data: UserLogin,
):

    email = (
        login_data.email
        .strip()
        .lower()
    )

    user = (
        user_repository.get_user_by_email(
            db,
            email,
        )
    )

    if (
        user is None
        or not verify_password(
            login_data.password,
            user.hashed_password,
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    access_token = create_access_token(
        user.id
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }