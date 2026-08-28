from sqlalchemy.orm import Session

from app.models.coach_note import CoachNote


def get_all_notes(db: Session):
    return db.query(CoachNote).all()


def get_note_by_id(
    db: Session,
    note_id: int
):
    return (
        db.query(CoachNote)
        .filter(CoachNote.id == note_id)
        .first()
    )


def get_notes_by_player(
    db: Session,
    player_id: int
):
    return (
        db.query(CoachNote)
        .filter(
            CoachNote.player_id == player_id
        )
        .all()
    )


def get_notes_by_match(
    db: Session,
    match_id: int
):
    return (
        db.query(CoachNote)
        .filter(
            CoachNote.match_id == match_id
        )
        .all()
    )


def create_note(
    db: Session,
    note_data: dict
):
    note = CoachNote(
        **note_data
    )

    db.add(note)
    db.commit()
    db.refresh(note)

    return note


def update_note(
    db: Session,
    note_id: int,
    note_data: dict
):
    note = get_note_by_id(
        db,
        note_id
    )

    if note is None:
        return None

    for key, value in note_data.items():
        setattr(
            note,
            key,
            value
        )

    db.commit()
    db.refresh(note)

    return note


def delete_note(
    db: Session,
    note_id: int
):
    note = get_note_by_id(
        db,
        note_id
    )

    if note is None:
        return False

    db.delete(note)
    db.commit()

    return True