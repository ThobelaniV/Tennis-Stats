# MatchPoint API

FastAPI + SQLAlchemy + Alembic REST API for Tennis MatchPoint, backed by
PostgreSQL.

## Prerequisites

- Python 3.11+ (3.13 tested)
- Access to the shared PostgreSQL database (ask the team for credentials)

## Setup

```bash
cd BackEnd
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
# source .venv/bin/activate

pip install -r requirements.txt

cp .env.example .env      # then fill in the real database credentials
```

## Database migrations

```bash
alembic upgrade head          # apply all migrations
alembic revision --autogenerate -m "describe change"   # create a new one
alembic downgrade -1          # roll back the last migration
```

## Run

```bash
uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Interactive docs (Swagger): http://127.0.0.1:8000/docs
- CORS already allows the Vite dev server (http://localhost:5173).

## Layout

```
app/
  main.py            FastAPI app, CORS, router registration
  config/database.py engine, session, get_db dependency
  models/            SQLAlchemy ORM models (one table each)
  schemas/           Pydantic request/response models
  repositories/      raw DB queries
  services/          business logic, HTTP error mapping
  routes/            APIRouter definitions
alembic/             migration environment + versions/
```

Request flow: `routes` -> `services` -> `repositories` -> `models`.

See [../INTEGRATION.md](../INTEGRATION.md) for how the frontend connects to this
API and the plan for wiring the remaining pages.
