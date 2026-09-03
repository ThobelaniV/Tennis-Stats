from pydantic import BaseModel


class RallyBreakdown(BaseModel):
    one_to_three: int
    four_to_six: int
    seven_to_nine: int
    ten_plus: int


class MatchAnalyticsResponse(BaseModel):
    match_id: int

    total_points: int

    aces: int
    double_faults: int

    first_serve_percentage: float
    first_serve_points_won_percentage: float
    second_serve_points_won_percentage: float

    rally_win_percentage: float
    average_rally_length: float


class PlayerAnalyticsResponse(BaseModel):
    player_id: int

    total_matches: int
    total_points: int

    aces: int
    double_faults: int

    first_serve_percentage: float
    first_serve_points_won_percentage: float
    second_serve_points_won_percentage: float

    rally_win_percentage: float
    average_rally_length: float

    rally_breakdown: RallyBreakdown