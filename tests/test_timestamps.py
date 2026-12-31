from datetime import datetime, timedelta, timezone

from app.models import to_utc_iso


def create_quiz_with_attempt(client):
    quiz = client.post("/api/quizzes", json={"title": "Time Quiz"}).get_json()
    quiz_id = quiz["id"]
    client.post(f"/api/quizzes/{quiz_id}/questions", json={
        "text": "What is 1 + 1?",
        "option_a": "1",
        "option_b": "2",
        "option_c": "3",
        "option_d": "4",
        "correct_option": "B",
    })
    client.post(f"/api/quizzes/{quiz_id}/submit", json={
        "player_name": "Asha",
        "answers": {},
        "time_taken_seconds": 5,
    })
    return quiz_id


def assert_recent_utc_time(value):
    parsed = datetime.fromisoformat(value)
    assert parsed.utcoffset() == timedelta(0)
    assert abs(datetime.now(timezone.utc) - parsed) < timedelta(minutes=1)


def test_quiz_created_at_has_utc_offset(client):
    created = client.post("/api/quizzes", json={"title": "Maths"}).get_json()
    assert_recent_utc_time(created["created_at"])

    listed = client.get("/api/quizzes").get_json()[0]
    assert_recent_utc_time(listed["created_at"])

    fetched = client.get(f"/api/quizzes/{created['id']}").get_json()
    assert_recent_utc_time(fetched["created_at"])


def test_attempt_created_at_has_utc_offset(client):
    quiz_id = create_quiz_with_attempt(client)

    history = client.get("/api/players/Asha/attempts").get_json()
    assert_recent_utc_time(history[0]["created_at"])

    board = client.get(f"/api/quizzes/{quiz_id}/leaderboard").get_json()
    assert_recent_utc_time(board[0]["created_at"])


def test_to_utc_iso_treats_stored_values_as_utc():
    stored = datetime(2026, 11, 20, 14, 0, 0)
    assert to_utc_iso(stored) == "2026-11-20T14:00:00+00:00"


def test_to_utc_iso_converts_other_offsets_to_utc():
    india = timezone(timedelta(hours=5, minutes=30))
    value = datetime(2026, 11, 20, 19, 30, 0, tzinfo=india)
    assert to_utc_iso(value) == "2026-11-20T14:00:00+00:00"
