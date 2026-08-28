from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    player_repository,
    point_repository,
)


def get_match_analytics(
    db: Session,
    match_id: int
):
    match = match_repository.get_match_by_id(
        db,
        match_id
    )

    if match is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found"
        )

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

    aces = 0
    double_faults = 0
    first_serves = 0

    rally_points = 0
    rally_wins = 0

    rally_lengths = []

    for point in points:

        if point.serve_outcome == "ACE":
            aces += 1

        if point.serve_outcome == "DOUBLE_FAULT":
            double_faults += 1

        if point.serve_outcome in [
            "FIRST_SERVE",
            "ACE",
        ]:
            first_serves += 1

        if point.rally_outcome is not None:
            rally_points += 1

            if point.rally_outcome == "WON":
                rally_wins += 1

        if point.rally_length is not None:
            rally_lengths.append(
                point.rally_length
            )

    first_serve_percentage = (
        first_serves / total_points
    ) * 100

    if rally_points > 0:
        rally_win_percentage = (
            rally_wins / rally_points
        ) * 100
    else:
        rally_win_percentage = 0.0

    if len(rally_lengths) > 0:
        average_rally_length = (
            sum(rally_lengths)
            / len(rally_lengths)
        )
    else:
        average_rally_length = 0.0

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


def get_player_analytics(
    db: Session,
    player_id: int
):
    player = player_repository.get_player_by_id(
        db,
        player_id
    )

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    matches = match_repository.get_matches_by_player(
        db,
        player_id
    )

    all_points = []

    for match in matches:
        match_points = (
            point_repository.get_points_by_match(
                db,
                match.id
            )
        )

        all_points.extend(match_points)

    total_matches = len(matches)
    total_points = len(all_points)

    aces = 0
    double_faults = 0

    rally_points = 0
    rally_wins = 0

    rally_lengths = []

    one_to_three = 0
    four_to_six = 0
    seven_to_nine = 0
    ten_plus = 0

    for point in all_points:

        # ACE
        if point.serve_outcome == "ACE":
            aces += 1

        # DOUBLE FAULT
        if point.serve_outcome == "DOUBLE_FAULT":
            double_faults += 1

        # RALLY RESULT
        if point.rally_outcome is not None:

            rally_points += 1

            if point.rally_outcome == "WON":
                rally_wins += 1

        # RALLY LENGTH
        if point.rally_length is not None:

            length = point.rally_length

            rally_lengths.append(length)

            if length <= 3:
                one_to_three += 1

            elif length <= 6:
                four_to_six += 1

            elif length <= 9:
                seven_to_nine += 1

            else:
                ten_plus += 1

    if rally_points > 0:
        rally_win_percentage = (
            rally_wins / rally_points
        ) * 100
    else:
        rally_win_percentage = 0.0

    if len(rally_lengths) > 0:
        average_rally_length = (
            sum(rally_lengths)
            / len(rally_lengths)
        )
    else:
        average_rally_length = 0.0

    return {
        "player_id": player_id,

        "total_matches": total_matches,
        "total_points": total_points,

        "aces": aces,
        "double_faults": double_faults,

        "rally_win_percentage": round(
            rally_win_percentage,
            2
        ),

        "average_rally_length": round(
            average_rally_length,
            2
        ),

        "rally_breakdown": {
            "one_to_three": one_to_three,
            "four_to_six": four_to_six,
            "seven_to_nine": seven_to_nine,
            "ten_plus": ten_plus,
        }
    }