from fastapi import FastAPI

from app.routes.players import router as players_router


app = FastAPI(title="MatchPoint API")

app.include_router(players_router)


@app.get("/")
def root():
    return {"message": "MatchPoint backend is running"}