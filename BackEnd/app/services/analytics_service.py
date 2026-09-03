from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import (
    match_repository,
    player_repository,
    point_repository,
)


def calculate_statistics(points):

    total_points = len(points)

    aces = 0
    double_faults = 0

    first_serve_points = 0
    second_serve_points = 0

    first_serve_points_won = 0
    second_serve_points_won = 0

    rally_points = 0
    rally_wins = 0

    rally_lengths = []

    one_to_three = 0
    four_to_six = 0
    seven_to_nine = 0
    ten_plus = 0

    for point in points:

        # -------------------------
        # SERVES
        # -------------------------

        if point.serve_number == 1:

            first_serve_points += 1

            if (
                point.serve_result == "ACE"
                or (
                    point.serve_result == "IN"
                    and point.rally_outcome == "WON"
                )
            ):
                first_serve_points_won += 1

        elif point.serve_number == 2:

            second_serve_points += 1

            if (
                point.serve_result == "ACE"
                or (
                    point.serve_result == "IN"
                    and point.rally_outcome == "WON"
                )
            ):
                second_serve_points_won += 1

        # -------------------------
        # ACE / DOUBLE FAULT
        # -------------------------

        if point.serve_result == "ACE":
            aces += 1

        if point.serve_result == "DOUBLE_FAULT":
            double_faults += 1

        # -------------------------
        # RALLY RESULTS
        # -------------------------

        if point.rally_outcome is not None:

            rally_points += 1

            if point.rally_outcome == "WON":
                rally_wins += 1

        # -------------------------
        # RALLY LENGTH
        # -------------------------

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

    # -------------------------
    # FIRST SERVE %
    # -------------------------

    if total_points > 0:

        first_serve_percentage = (
            first_serve_points
            / total_points
        ) * 100

    else:

        first_serve_percentage = 0.0

    # -------------------------
    # FIRST SERVE POINTS WON %
    # -------------------------

    if first_serve_points > 0:

        first_serve_points_won_percentage = (
            first_serve_points_won
            / first_serve_points
        ) * 100

    else:

        first_serve_points_won_percentage = 0.0

    # -------------------------
    # SECOND SERVE POINTS WON %
    # -------------------------

    if second_serve_points > 0:

        second_serve_points_won_percentage = (
            second_serve_points_won
            / second_serve_points
        ) * 100

    else:

        second_serve_points_won_percentage = 0.0

    # -------------------------
    # RALLY WIN %
    # -------------------------

    if rally_points > 0:

        rally_win_percentage = (
            rally_wins
            / rally_points
        ) * 100

    else:

        rally_win_percentage = 0.0

    # -------------------------
    # AVG RALLY LENGTH
    # -------------------------

    if len(rally_lengths) > 0:

        average_rally_length = (
            sum(rally_lengths)
            / len(rally_lengths)
        )

    else:

        average_rally_length = 0.0

    return {

        "total_points":
            total_points,

        "aces":
            aces,

        "double_faults":
            double_faults,

        "first_serve_percentage":
            round(
                first_serve_percentage,
                2
            ),

        "first_serve_points_won_percentage":
            round(
                first_serve_points_won_percentage,
                2
            ),

        "second_serve_points_won_percentage":
            round(
                second_serve_points_won_percentage,
                2
            ),

        "rally_win_percentage":
            round(
                rally_win_percentage,
                2
            ),

        "average_rally_length":
            round(
                average_rally_length,
                2
            ),

        "rally_breakdown": {

            "one_to_three":
                one_to_three,

            "four_to_six":
                four_to_six,

            "seven_to_nine":
                seven_to_nine,

            "ten_plus":
                ten_plus,
        },
    }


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

    stats = calculate_statistics(
        points
    )

    return {

        "match_id":
            match_id,

        "total_points":
            stats["total_points"],

        "aces":
            stats["aces"],

        "double_faults":
            stats["double_faults"],

        "first_serve_percentage":
            stats["first_serve_percentage"],

        "first_serve_points_won_percentage":
            stats[
                "first_serve_points_won_percentage"
            ],

        "second_serve_points_won_percentage":
            stats[
                "second_serve_points_won_percentage"
            ],

        "rally_win_percentage":
            stats["rally_win_percentage"],

        "average_rally_length":
            stats["average_rally_length"],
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

        all_points.extend(
            match_points
        )

    stats = calculate_statistics(
        all_points
    )

    return {

        "player_id":
            player_id,

        "total_matches":
            len(matches),

        "total_points":
            stats["total_points"],

        "aces":
            stats["aces"],

        "double_faults":
            stats["double_faults"],

        "first_serve_percentage":
            stats["first_serve_percentage"],

        "first_serve_points_won_percentage":
            stats[
                "first_serve_points_won_percentage"
            ],

        "second_serve_points_won_percentage":
            stats[
                "second_serve_points_won_percentage"
            ],

        "rally_win_percentage":
            stats["rally_win_percentage"],

        "average_rally_length":
            stats["average_rally_length"],

        "rally_breakdown":
            stats["rally_breakdown"],
    }