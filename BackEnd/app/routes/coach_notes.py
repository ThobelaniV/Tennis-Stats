from fastapi import (
    APIRouter,
    Depends,
    status,
)
from sqlalchemy.orm import Session

from app.config.database import get_db

from app.schemas.coach_note import (
    CoachNoteCreate,
    CoachNoteResponse,
)

from app.services import coach_note_service


router = APIRouter(
    tags=["Coach Notes"]
)


@router.get(
    "/notes",
    response_model=list[CoachNoteResponse]
)
def get_all_notes(
    db: Session = Depends(get_db)
):
    return coach_note_service.get_all_notes(
        db
    )


@router.get(
    "/notes/{note_id}",
    response_model=CoachNoteResponse
)
def get_note(
    note_id: int,
    db: Session = Depends(get_db)
):
    return coach_note_service.get_note(
        db,
        note_id
    )


@router.get(
    "/players/{player_id}/notes",
    response_model=list[CoachNoteResponse]
)
def get_player_notes(
    player_id: int,
    db: Session = Depends(get_db)
):
    return coach_note_service.get_player_notes(
        db,
        player_id
    )


@router.get(
    "/matches/{match_id}/notes",
    response_model=list[CoachNoteResponse]
)
def get_match_notes(
    match_id: int,
    db: Session = Depends(get_db)
):
    return coach_note_service.get_match_notes(
        db,
        match_id
    )


@router.post(
    "/notes",
    response_model=CoachNoteResponse,
    status_code=status.HTTP_201_CREATED
)
def create_note(
    note: CoachNoteCreate,
    db: Session = Depends(get_db)
):
    return coach_note_service.create_note(
        db,
        note
    )


@router.put(
    "/notes/{note_id}",
    response_model=CoachNoteResponse
)
def update_note(
    note_id: int,
    note: CoachNoteCreate,
    db: Session = Depends(get_db)
):
    return coach_note_service.update_note(
        db,
        note_id,
        note
    )


@router.delete(
    "/notes/{note_id}"
)
def delete_note(
    note_id: int,
    db: Session = Depends(get_db)
):
    return coach_note_service.delete_note(
        db,
        note_id
    )