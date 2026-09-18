import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

from app.config.exceptions import (
    database_exception_handler,
    unexpected_exception_handler,
)

from app.routes.auth import router as auth_router
from app.routes.players import router as players_router
from app.routes.matches import router as matches_router
from app.routes.points import router as points_router
from app.routes.analytics import router as analytics_router
from app.routes.coach_notes import router as coach_notes_router
from app.routes.training_focus import router as training_focus_router
from app.routes.opponents import router as opponents_router


app = FastAPI(
    title="MatchPoint API",
    description=(
        "Backend API for the MatchPoint "
        "Tennis Statistics Tracker."
    ),
    version="1.0.0",
)


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

frontend_url = os.getenv(
    "FRONTEND_URL"
)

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


app.add_exception_handler(
    SQLAlchemyError,
    database_exception_handler,
)

app.add_exception_handler(
    Exception,
    unexpected_exception_handler,
)


app.include_router(auth_router)
app.include_router(players_router)
app.include_router(matches_router)
app.include_router(points_router)
app.include_router(analytics_router)
app.include_router(coach_notes_router)
app.include_router(training_focus_router)
app.include_router(opponents_router)


@app.get(
    "/",
    tags=["System"]
)
def root():
    return {
        "name": "MatchPoint API",
        "version": "1.0.0",
        "status": "running",
    }


@app.get(
    "/health",
    tags=["System"]
)
def health_check():
    return {
        "status": "healthy",
    }