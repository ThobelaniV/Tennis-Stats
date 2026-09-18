from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    opponent_repository,
    player_repository,
)
from app.schemas.match import (
    MatchCreate,
    MatchUpdate,
)


def get_matches(
    db: Session,
    user_id: int
):
    return match_repository.get_all_matches(
        db,
        user_id
    )


def get_match(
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

    return match


def resolve_opponent(
    db: Session,
    user_id: int,
    opponent_name: str,
    opponent_id: int | None = None
):
    clean_name = opponent_name.strip()

    if opponent_id is not None:
        opponent = (
            opponent_repository.get_opponent_by_id(
                db,
                opponent_id,
                user_id
            )
        )

        if opponent is None:
            raise HTTPException(
                status_code=404,
                detail="Opponent not found"
            )

        return opponent

    opponent = (
        opponent_repository.get_opponent_by_name(
            db,
            clean_name,
            user_id
        )
    )

    if opponent is not None:
        return opponent

    return opponent_repository.create_opponent(
        db,
        {
            "name": clean_name,
            "handedness": None,
            "notes": None,
        },
        user_id
    )


def create_match(
    db: Session,
    match: MatchCreate,
    user_id: int
):
    player = player_repository.get_player_by_id(
        db,
        match.player_id,
        user_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    opponent = resolve_opponent(
        db,
        user_id,
        match.opponent_name,
        match.opponent_id
    )

    match_data = match.model_dump()

    match_data["opponent_id"] = opponent.id

    # Keep the text field synchronized with the
    # cached opponent profile.
    match_data["opponent_name"] = opponent.name

    match_data["status"] = match.status.value

    return match_repository.create_match(
        db,
        match_data
    )


def update_match(
    db: Session,
    match_id: int,
    match: MatchUpdate,
    user_id: int
):
    existing_match = (
        match_repository.get_match_by_id(
            db,
            match_id,
            user_id
        )
    )

    if existing_match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    match_data = match.model_dump(
        exclude_unset=True
    )

    if "player_id" in match_data:
        player = (
            player_repository.get_player_by_id(
                db,
                match_data["player_id"],
                user_id
            )
        )

        if player is None:
            raise HTTPException(
                status_code=404,
                detail="Player not found"
            )

    opponent_name_changed = (
        "opponent_name" in match_data
    )

    opponent_id_changed = (
        "opponent_id" in match_data
    )

    if (
        opponent_name_changed
        or opponent_id_changed
    ):
        opponent_name = match_data.get(
            "opponent_name",
            existing_match.opponent_name
        )

        opponent_id = match_data.get(
            "opponent_id"
        )

        # If the name itself changed without an
        # explicit opponent ID, search/create the
        # appropriate cached opponent.
        if (
            opponent_name_changed
            and not opponent_id_changed
        ):
            opponent_id = None

        opponent = resolve_opponent(
            db,
            user_id,
            opponent_name,
            opponent_id
        )

        match_data["opponent_id"] = (
            opponent.id
        )

        match_data["opponent_name"] = (
            opponent.name
        )

    if (
        "status" in match_data
        and match_data["status"] is not None
    ):
        match_data["status"] = (
            match_data["status"].value
        )

    updated_match = (
        match_repository.update_match(
            db,
            match_id,
            user_id,
            match_data
        )
    )

    if updated_match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return updated_match


def delete_match(
    db: Session,
    match_id: int,
    user_id: int
):
    deleted = (
        match_repository.delete_match(
            db,
            match_id,
            user_id
        )
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    return {
        "message":
            "Match deleted successfully"
    }