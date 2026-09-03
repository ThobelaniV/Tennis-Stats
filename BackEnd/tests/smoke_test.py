import requests


BASE_URL = "https://matchpoint-backend-v286.onrender.com"


def check(name, response, expected_status):
    if response.status_code == expected_status:
        print(f"PASS  {name}")
        return True

    print(
        f"FAIL  {name} "
        f"[expected {expected_status}, got {response.status_code}]"
    )

    try:
        print("      Response:", response.json())
    except Exception:
        print("      Response:", response.text)

    return False


def cleanup_point(point_id):
    try:
        requests.delete(
            f"{BASE_URL}/points/{point_id}",
            timeout=10
        )
    except Exception:
        pass


def cleanup_note(note_id):
    try:
        requests.delete(
            f"{BASE_URL}/notes/{note_id}",
            timeout=10
        )
    except Exception:
        pass


def cleanup_focus(focus_id):
    try:
        requests.delete(
            f"{BASE_URL}/training-focus/{focus_id}",
            timeout=10
        )
    except Exception:
        pass


def cleanup_match(match_id):
    try:
        requests.delete(
            f"{BASE_URL}/matches/{match_id}",
            timeout=10
        )
    except Exception:
        pass


def cleanup_player(player_id):
    try:
        requests.delete(
            f"{BASE_URL}/players/{player_id}",
            timeout=10
        )
    except Exception:
        pass


def main():

    print("\nMATCHPOINT API SMOKE TEST")
    print("=" * 50)

    passed = 0
    total = 0

    player_id = None
    match_id = None
    point_id = None
    note_id = None
    focus_id = None

    try:

        # -------------------------------------------------
        # Health
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/health",
            timeout=10
        )

        total += 1

        if check(
            "Health endpoint",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Create Player
        # -------------------------------------------------

        player_data = {
            "first_name": "API",
            "last_name": "TestPlayer",
            "age": 21,
            "handedness": "Right",
            "sex": "Male",
            "height": 180,
            "photo": None,
        }

        response = requests.post(
            f"{BASE_URL}/players",
            json=player_data,
            timeout=10
        )

        total += 1

        if check(
            "Create player",
            response,
            201
        ):
            passed += 1
            player_id = response.json()["id"]

        else:
            return


        # -------------------------------------------------
        # Get Player
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/players/{player_id}",
            timeout=10
        )

        total += 1

        if check(
            "Get player",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Get Players
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/players",
            timeout=10
        )

        total += 1

        if check(
            "Get players",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Create Match
        # -------------------------------------------------

        match_data = {
            "player_id": player_id,
            "opponent_name": "API Opponent",
            "match_type": "Singles",
            "court_surface": "Hard",
            "best_of": 3,
            "status": "SCHEDULED",
        }

        response = requests.post(
            f"{BASE_URL}/matches",
            json=match_data,
            timeout=10
        )

        total += 1

        if check(
            "Create match",
            response,
            201
        ):
            passed += 1
            match_id = response.json()["id"]

        else:
            return


        # -------------------------------------------------
        # Get Match
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/matches/{match_id}",
            timeout=10
        )

        total += 1

        if check(
            "Get match",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Get Matches
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/matches",
            timeout=10
        )

        total += 1

        if check(
            "Get matches",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Update Match
        # -------------------------------------------------

        response = requests.put(
            f"{BASE_URL}/matches/{match_id}",
            json={
                "status": "LIVE"
            },
            timeout=10
        )

        total += 1

        if check(
            "Update match",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Create Point
        # -------------------------------------------------

        point_data = {
            "serve_number": 1,
            "serve_result": "IN",
            "rally_outcome": "WON",
            "rally_length": 4,
        }

        response = requests.post(
            f"{BASE_URL}/matches/{match_id}/points",
            json=point_data,
            timeout=10
        )

        total += 1

        if check(
            "Create point",
            response,
            201
        ):
            passed += 1
            point_id = response.json()["id"]

        else:
            return


        # -------------------------------------------------
        # Get Match Points
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/matches/{match_id}/points",
            timeout=10
        )

        total += 1

        if check(
            "Get match points",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Match Analytics
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/matches/{match_id}/analytics",
            timeout=10
        )

        total += 1

        if check(
            "Match analytics",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Player Analytics
        # -------------------------------------------------

        response = requests.get(
            f"{BASE_URL}/players/{player_id}/analytics",
            timeout=10
        )

        total += 1

        if check(
            "Player analytics",
            response,
            200
        ):
            passed += 1


        # -------------------------------------------------
        # Coach Note
        # -------------------------------------------------

        note_data = {
            "player_id": player_id,
            "match_id": match_id,
            "note": "API smoke test note",
            "category": "TEST",
        }

        response = requests.post(
            f"{BASE_URL}/notes",
            json=note_data,
            timeout=10
        )

        total += 1

        if check(
            "Create coach note",
            response,
            201
        ):
            passed += 1
            note_id = response.json()["id"]


        # -------------------------------------------------
        # Training Focus
        # -------------------------------------------------

        focus_data = {
            "player_id": player_id,
            "match_id": match_id,
            "title": "API Test Focus",
            "description": "Created by smoke test",
        }

        response = requests.post(
            f"{BASE_URL}/training-focus",
            json=focus_data,
            timeout=10
        )

        total += 1

        if check(
            "Create training focus",
            response,
            201
        ):
            passed += 1
            focus_id = response.json()["id"]


        # -------------------------------------------------
        # Validation - Invalid Player
        # -------------------------------------------------

        response = requests.post(
            f"{BASE_URL}/players",
            json={
                "first_name": "",
                "last_name": "Invalid",
                "age": -5,
            },
            timeout=10
        )

        total += 1

        if check(
            "Reject invalid player",
            response,
            422
        ):
            passed += 1


        # -------------------------------------------------
        # Validation - Invalid Match
        # -------------------------------------------------

        response = requests.post(
            f"{BASE_URL}/matches",
            json={
                "player_id": player_id,
                "opponent_name": "Bad Match",
                "match_type": "Singles",
                "court_surface": "Hard",
                "best_of": 4,
            },
            timeout=10
        )

        total += 1

        if check(
            "Reject invalid best_of",
            response,
            422
        ):
            passed += 1


        # -------------------------------------------------
        # Validation - Invalid Double Fault
        # -------------------------------------------------

        response = requests.post(
            f"{BASE_URL}/matches/{match_id}/points",
            json={
                "serve_number": 1,
                "serve_result": "DOUBLE_FAULT",
            },
            timeout=10
        )

        total += 1

        if check(
            "Reject first-serve double fault",
            response,
            422
        ):
            passed += 1


    finally:

        # -------------------------------------------------
        # Cleanup
        # -------------------------------------------------

        print("\nCleaning up test data...")

        if note_id is not None:
            cleanup_note(note_id)

        if focus_id is not None:
            cleanup_focus(focus_id)

        if point_id is not None:
            cleanup_point(point_id)

        if match_id is not None:
            cleanup_match(match_id)

        if player_id is not None:
            cleanup_player(player_id)


        # -------------------------------------------------
        # Results
        # -------------------------------------------------

        print("\n" + "=" * 50)
        print(
            f"RESULT: {passed}/{total} tests passed"
        )

        if passed == total and total > 0:
            print(
                "MATCHPOINT API SMOKE TEST PASSED"
            )
        else:
            print(
                "MATCHPOINT API SMOKE TEST HAS FAILURES"
            )


if __name__ == "__main__":
    main()