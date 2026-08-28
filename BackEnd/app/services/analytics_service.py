from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    point_repository,
)


def get_match_analytics(
    db: Session,
    match_id: int
):
    # Make sure the match exists
    match = match_repository.get_match_by_id(
        db,
        match_id
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

    # Get every point recorded for this match
    points = point_repository.get_points_by_match(
        db,
        match_id
    )

    total_points = len(points)

    if total_points == 0:
        return {
            "match_id": match_id,
            "total_points": 0,
            "aces": 0,
            "double_faults": 0,
            "first_serve_percentage": 0.0,
            "rally_win_percentage": 0.0,
            "average_rally_length": 0.0,
        }

    # -----------------------------
    # ACES
    # -----------------------------

    aces = 0

    for point in points:
        if point.serve_outcome == "ACE":
            aces += 1

    # -----------------------------
    # DOUBLE FAULTS
    # -----------------------------

    double_faults = 0

    for point in points:
        if point.serve_outcome == "DOUBLE_FAULT":
            double_faults += 1

    # -----------------------------
    # FIRST SERVE %
    # -----------------------------

    first_serves = 0

    for point in points:
        if point.serve_outcome in [
            "FIRST_SERVE",
            "ACE",
        ]:
            first_serves += 1

    first_serve_percentage = (
        first_serves / total_points
    ) * 100

    # -----------------------------
    # RALLY WIN %
    # -----------------------------

    rallies = []

    for point in points:
        if point.rally_outcome is not None:
            rallies.append(point)

    rally_wins = 0

    for point in rallies:
        if point.rally_outcome == "WON":
            rally_wins += 1

    if len(rallies) > 0:
        rally_win_percentage = (
            rally_wins / len(rallies)
        ) * 100
    else:
        rally_win_percentage = 0.0

    # -----------------------------
    # AVERAGE RALLY LENGTH
    # -----------------------------

    rally_lengths = []

    for point in points:
        if point.rally_length is not None:
            rally_lengths.append(
                point.rally_length
            )

    if len(rally_lengths) > 0:
        average_rally_length = (
            sum(rally_lengths)
            / len(rally_lengths)
        )
    else:
        average_rally_length = 0.0

    # -----------------------------
    # FINAL RESULT
    # -----------------------------

    return {
        "match_id": match_id,
        "total_points": total_points,
        "aces": aces,
        "double_faults": double_faults,

        "first_serve_percentage": round(
            first_serve_percentage,
            2
        ),

        "rally_win_percentage": round(
            rally_win_percentage,
            2
        ),

        "average_rally_length": round(
            average_rally_length,
            2
        ),
    }