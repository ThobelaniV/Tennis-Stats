points = []


def get_all_points():
    return points


def get_point_by_id(point_id: int):
    for point in points:
        if point["id"] == point_id:
            return point

    return None


def get_points_by_match(match_id: int):
    return [
        point
        for point in points
        if point["match_id"] == match_id
    ]


def create_point(match_id: int, point_data: dict):
    new_point = {
        "id": len(points) + 1,
        "match_id": match_id,
        **point_data,
    }

    points.append(new_point)

    return new_point