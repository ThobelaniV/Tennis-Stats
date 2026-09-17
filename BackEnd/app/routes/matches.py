from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.config.auth import get_current_user
from app.config.database import get_db
from app.models.user import User
from app.schemas.match import (
    MatchCreate,
    MatchUpdate,
    MatchResponse,
)
from app.services import match_service


router = APIRouter(
    prefix="/matches",
    tags=["Matches"]
)


@router.get(
    "",
    response_model=list[MatchResponse]
)
def get_matches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return match_service.get_matches(
        db,
        current_user.id
    )


@router.post(
    "",
    response_model=MatchResponse,
    status_code=status.HTTP_201_CREATED
)
def create_match(
    match: MatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return match_service.create_match(
        db,
        match,
        current_user.id
    )


@router.get(
    "/{match_id}",
    response_model=MatchResponse
)
def get_match(
    match_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return match_service.get_match(
        db,
        match_id,
        current_user.id
    )


@router.put(
    "/{match_id}",
    response_model=MatchResponse
)
def update_match(
    match_id: int,
    match: MatchUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return match_service.update_match(
        db,
        match_id,
        match,
        current_user.id
    )


@router.delete(
    "/{match_id}"
)
def delete_match(
    match_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return match_service.delete_match(
        db,
        match_id,
        current_user.id
    )
