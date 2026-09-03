import os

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
    description="Backend API for the MatchPoint Tennis Statistics Tracker.",
    version="1.0.0",
)


# ---------------------------------------------------------
# CORS
# ---------------------------------------------------------
# Local development URLs are always allowed.
#
# When the frontend is deployed, set FRONTEND_URL in Render
# to the deployed frontend URL.
#
# Example:
# FRONTEND_URL=https://matchpoint.example.com
# ---------------------------------------------------------

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    frontend_url = frontend_url.rstrip("/")

    if frontend_url not in origins:
        origins.append(frontend_url)


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------
# API Routes
# ---------------------------------------------------------

app.include_router(players_router)
app.include_router(matches_router)
app.include_router(points_router)
app.include_router(analytics_router)
app.include_router(coach_notes_router)
app.include_router(training_focus_router)


# ---------------------------------------------------------
# Root
# ---------------------------------------------------------

@app.get(
    "/",
    tags=["System"],
)
def root():
    return {
        "name": "MatchPoint API",
        "version": "1.0.0",
        "status": "running",
    }


# ---------------------------------------------------------
# Health Check
# ---------------------------------------------------------

@app.get(
    "/health",
    tags=["System"],
)
def health_check():
    return {
        "status": "healthy",
    }