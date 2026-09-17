from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    coach_note_repository,
    match_repository,
    player_repository,
)
from app.schemas.coach_note import CoachNoteCreate


def get_all_notes(
    db: Session,
    user_id: int
):
    return coach_note_repository.get_all_notes(
        db,
        user_id
    )


def get_note(
    db: Session,
    note_id: int,
    user_id: int
):
    note = coach_note_repository.get_note_by_id(
        db,
        note_id,
        user_id
    )

    if note is None:
        raise HTTPException(
            status_code=404,
            detail="Coach note not found"
        )

    return note


def get_player_notes(
    db: Session,
    player_id: int,
    user_id: int
):
    player = player_repository.get_player_by_id(
        db,
        player_id,
        user_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return coach_note_repository.get_notes_by_player(
        db,
        player_id,
        user_id
    )


def get_match_notes(
    db: Session,
    match_id: int,
    user_id: int
):
    match = match_repository.get_match_by_id(
        db,
        match_id,
        user_id
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return coach_note_repository.get_notes_by_match(
        db,
        match_id,
        user_id
    )


def create_note(
    db: Session,
    note: CoachNoteCreate,
    user_id: int
):
    player = player_repository.get_player_by_id(
        db,
        note.player_id,
        user_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    if note.match_id is not None:

        match = match_repository.get_match_by_id(
            db,
            note.match_id,
            user_id
        )

        if match is None:
            raise HTTPException(
                status_code=404,
                detail="Match not found"
            )

        if match.player_id != note.player_id:
            raise HTTPException(
                status_code=400,
                detail="Match does not belong to this player"
            )

    note_data = {
        "player_id": note.player_id,
        "match_id": note.match_id,
        "note": note.note,
        "category": note.category,
    }

    return coach_note_repository.create_note(
        db,
        note_data
    )


def update_note(
    db: Session,
    note_id: int,
    note: CoachNoteCreate,
    user_id: int
):
    existing_note = coach_note_repository.get_note_by_id(
        db,
        note_id,
        user_id
    )

    if existing_note is None:
        raise HTTPException(
            status_code=404,
            detail="Coach note not found"
        )

    player = player_repository.get_player_by_id(
        db,
        note.player_id,
        user_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    if note.match_id is not None:

        match = match_repository.get_match_by_id(
            db,
            note.match_id,
            user_id
        )

        if match is None:
            raise HTTPException(
                status_code=404,
                detail="Match not found"
            )

        if match.player_id != note.player_id:
            raise HTTPException(
                status_code=400,
                detail="Match does not belong to this player"
            )

    note_data = {
        "player_id": note.player_id,
        "match_id": note.match_id,
        "note": note.note,
        "category": note.category,
    }

    updated_note = (
        coach_note_repository.update_note(
            db,
            note_id,
            user_id,
            note_data
        )
    )

    if updated_note is None:
        raise HTTPException(
            status_code=404,
            detail="Coach note not found"
        )

    return updated_note


def delete_note(
    db: Session,
    note_id: int,
    user_id: int
):
    deleted = (
        coach_note_repository.delete_note(
            db,
            note_id,
            user_id
        )
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Coach note not found"
        )

    return {
        "message": "Coach note deleted successfully"
    }