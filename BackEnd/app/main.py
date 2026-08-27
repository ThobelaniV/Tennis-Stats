from fastapi import FastAPI

from app.routes.players import router as players_router
from app.routes.matches import router as matches_router


app = FastAPI(title="MatchPoint API")

app.include_router(players_router)
app.include_router(matches_router)


@app.get("/")
def root():
    return {"message": "MatchPoint backend is running"}