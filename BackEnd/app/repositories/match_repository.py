matches = []


def get_all_matches():
    return matches


def get_match_by_id(match_id: int):
    for match in matches:
        if match["id"] == match_id:
            return match

    return None


def create_match(match_data: dict):
    new_match = {
        "id": len(matches) + 1,
        **match_data,
    }

    matches.append(new_match)

    return new_match


def update_match(match_id: int, match_data: dict):
    match = get_match_by_id(match_id)

    if match is None:
        return None

    match.update(match_data)

    return match


def delete_match(match_id: int):
    match = get_match_by_id(match_id)

    if match is None:
        return False

    matches.remove(match)

    return True