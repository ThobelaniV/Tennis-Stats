from fastapi import FastAPI

from app.routes.players import router as players_router
from app.routes.matches import router as matches_router
from app.routes.points import router as points_router
from app.routes.analytics import router as analytics_router
from app.routes.coach_notes import router as coach_notes_router
from app.routes.training_focus import router as training_focus_router


app = FastAPI(
    title="MatchPoint API",
    version="1.0.0"
)


app.include_router(players_router)
app.include_router(matches_router)
app.include_router(points_router)
app.include_router(analytics_router)
app.include_router(coach_notes_router)
app.include_router(training_focus_router)


@app.get("/")
def root():
    return {
        "message": "MatchPoint backend is running"
    }