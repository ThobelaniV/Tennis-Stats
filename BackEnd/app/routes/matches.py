from fastapi import APIRouter

from app.schemas.match import MatchCreate
from app.services import match_service


router = APIRouter(
    prefix="/matches",
    tags=["Matches"]
)


@router.get("")
def get_matches():
    return match_service.get_matches()


@router.post("")
def create_match(match: MatchCreate):
    return match_service.create_match(match)


@router.get("/{match_id}")
def get_match(match_id: int):
    return match_service.get_match(match_id)


@router.put("/{match_id}")
def update_match(
    match_id: int,
    match: MatchCreate
):
    return match_service.update_match(
        match_id,
        match
    )


@router.delete("/{match_id}")
def delete_match(match_id: int):
    return match_service.delete_match(match_id)