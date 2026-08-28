from fastapi import FastAPI

from app.config.database import Base, engine
from app.routes.players import router as players_router
from app.routes.matches import router as matches_router
from app.routes.points import router as points_router

# Import models so SQLAlchemy knows about them.
from app.models import Player, Match, Point


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="MatchPoint API",
    version="1.0.0"
)


app.include_router(players_router)
app.include_router(matches_router)
app.include_router(points_router)


@app.get("/")
def root():
    return {
        "message": "MatchPoint backend is running"
    }