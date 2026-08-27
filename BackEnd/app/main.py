from fastapi import FastAPI

from app.routes.players import router as players_router
from app.routes.matches import router as matches_router
from app.routes.points import router as points_router


app = FastAPI(title="MatchPoint API")

app.include_router(players_router)
app.include_router(matches_router)
app.include_router(points_router)


@app.get("/")
def root():
    return {"message": "MatchPoint backend is running"}