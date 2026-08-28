from pydantic import BaseModel


class MatchAnalyticsResponse(BaseModel):
    match_id: int
    total_points: int

    aces: int
    double_faults: int

    first_serve_percentage: float
    rally_win_percentage: float
    average_rally_length: float