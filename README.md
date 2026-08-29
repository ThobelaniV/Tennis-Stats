# Tennis MatchPoint

A tennis match-tracking and analytics app for coaches: manage a player roster,
run live point-by-point scoring, and review serve/rally analytics.

| Folder        | Stack                                                    |
| ------------- | ------------------------------------------------------- |
| `FrontEnd/`   | React 18 + TypeScript + Vite single-page app           |
| `BackEnd/`    | FastAPI + SQLAlchemy + Alembic REST API, PostgreSQL     |

## Prerequisites

- Node.js 18+ and npm
- Python 3.11+ (3.13 tested)
- Access to the shared PostgreSQL database (ask the team for credentials)

## Run the backend

```bash
cd BackEnd
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
cp .env.example .env            # then fill in the real database credentials
alembic upgrade head
uvicorn app.main:app --reload
```

API at http://127.0.0.1:8000 — docs at http://127.0.0.1:8000/docs.
Full details in [BackEnd/README.md](BackEnd/README.md).

## Run the frontend

```bash
cd FrontEnd
npm install
cp .env.example .env            # VITE_API_URL defaults to the local backend
npm run dev
```

App at http://localhost:5173. The backend already allows this origin via CORS.

## How the two connect

The frontend calls the backend over HTTP/JSON through modules in
`FrontEnd/src/services/`, all of which go through
`FrontEnd/src/services/apiClient.ts` (base URL, JSON handling, error shape, auth
token). `VITE_API_URL` in `FrontEnd/.env` points at the API.

Today only the Players page is wired to the API; every other page still reads
from `localStorage`. [INTEGRATION.md](INTEGRATION.md) is the plan for migrating
the rest.
