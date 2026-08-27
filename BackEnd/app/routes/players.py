from fastapi import APIRouter, HTTPException

from app.schemas.player import PlayerCreate


router = APIRouter()

players = []


@router.get("/players")
def get_players():
    return players


@router.post("/players")
def create_player(player: PlayerCreate):
    new_player = {
        "id": len(players) + 1,
        "first_name": player.first_name,
        "last_name": player.last_name,
        "age": player.age,
    }

    players.append(new_player)

    return new_player


@router.get("/players/{player_id}")
def get_player(player_id: int):
    for player in players:
        if player["id"] == player_id:
            return player

    raise HTTPException(
        status_code=404,
        detail="Player not found"
    )


@router.put("/players/{player_id}")
def update_player(player_id: int, updated_player: PlayerCreate):
    for player in players:
        if player["id"] == player_id:
            player["first_name"] = updated_player.first_name
            player["last_name"] = updated_player.last_name
            player["age"] = updated_player.age

            return player

    raise HTTPException(
        status_code=404,
        detail="Player not found"
    )


@router.delete("/players/{player_id}")
def delete_player(player_id: int):
    for player in players:
        if player["id"] == player_id:
            players.remove(player)

            return {
                "message": "Player deleted successfully"
            }

    raise HTTPException(
        status_code=404,
        detail="Player not found"
    )