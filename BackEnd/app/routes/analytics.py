from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config.database import get_db

from app.schemas.analytics import (
    MatchAnalyticsResponse,
    PlayerAnalyticsResponse,
)

from app.services import analytics_service


router = APIRouter(
    tags=["Analytics"]
)


@router.get(
    "/matches/{match_id}/analytics",
    response_model=MatchAnalyticsResponse
)
def get_match_analytics(
    match_id: int,
    db: Session = Depends(get_db)
):
    return analytics_service.get_match_analytics(
        db,
        match_id
    )


@router.get(
    "/players/{player_id}/analytics",
    response_model=PlayerAnalyticsResponse
)
def get_player_analytics(
    player_id: int,
    db: Session = Depends(get_db)
):
    return analytics_service.get_player_analytics(
        db,
        player_id
    )