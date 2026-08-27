players = []


def get_all_players():
    return players


def get_player_by_id(player_id: int):
    for player in players:
        if player["id"] == player_id:
            return player

    return None


def create_player(player_data: dict):
    new_player = {
        "id": len(players) + 1,
        **player_data,
    }

    players.append(new_player)

    return new_player


def update_player(player_id: int, player_data: dict):
    player = get_player_by_id(player_id)

    if player is None:
        return None

    player.update(player_data)

    return player


def delete_player(player_id: int):
    player = get_player_by_id(player_id)

    if player is None:
        return False

    players.remove(player)

    return True