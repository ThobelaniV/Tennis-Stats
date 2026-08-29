from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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


# Allow the React frontend to communicate with FastAPI
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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