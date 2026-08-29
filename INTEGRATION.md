# Frontend / Backend Integration Plan

## Where things stand

The backend is a working CRUD + analytics API. The frontend is currently a
standalone client-side app: `DataContext` keeps players and matches in React
state and mirrors them to `localStorage`; `AuthContext` does the same for a fake
logged-in coach.

The **only** real API call today is `FrontEnd/src/services/playerService.ts`
(GET/POST `/players`), used by `PlayerSetupPage`. Every other page reads
`localStorage` via `useData()`. Result: a player added on the Players page does
not appear in the Create Match dropdown, because the two read different stores.

## Decisions

| Question | Decision |
| --- | --- |
| Database for development | **Shared RDS** — everyone uses the same PostgreSQL instance; credentials in `BackEnd/.env` (gitignored). |
| Match score persistence | **JSON column on `matches`** — the frontend sends its computed `MatchState` (sets + winner); the backend stores it as-is. Reuses the tennis-scoring logic that already works client-side. |
| Authentication | **Build minimal JWT auth** — users table, register/login endpoints, `Depends(get_current_user)` on routers, token attached by `apiClient`. |
| Model alignment direction | **Grow the backend to match the frontend** — the UI already collects the richer fields; add nullable columns via Alembic migrations rather than deleting UI features. |

## Guiding approach

- **Backend = source of truth.** `DataContext` becomes an API client + cache, not
  a store. `localStorage` stays only for the auth token.
- **Vertical slices.** One entity at a time: model + migration + schema +
  frontend service + swap that entity out of `DataContext`. Ship and test each
  before the next.
- **All HTTP goes through `apiClient.ts`.** No `fetch` in components or contexts.

## Model gaps to reconcile

| Concept | Frontend (`src/types.ts`) | Backend (`app/schemas/`) |
| --- | --- | --- |
| IDs | `string` (random, client-generated) | `int` (DB auto-increment) |
| Player | `name` (first only), `surname`, `age`, `handedness`, `sex`, `height`, `photo`, `suggestedTraining`, `coachNote` | `first_name`, `last_name`, `age` |
| Opponent | free-text `playerBName` (optional `playerBId`) | `opponent_name` string |
| Match status | `upcoming` / `in_progress` / `completed` | `SCHEDULED` / `LIVE` / `COMPLETED` |
| Match fields | `surface`, `format`, `bestOf`, `tournamentName`, `tournamentType`, `location`, `startTime`, partners | `match_type`, `court_surface`, `match_date` |
| Score / sets | `match.state.sets` on the frontend | not modelled -> **JSON column** |
| Point serve | `ACE` / `FIRST_SERVE` / `SECOND_SERVE` / `DOUBLE_FAULT` | `serve_number` (1/2) + `serve_result` (`IN`/`ACE`/`DOUBLE_FAULT`) |
| Notes / training | freeform strings on the player | dedicated `coach_notes` / `training_focus` tables |
| Coach account | `AuthUser` in `localStorage` | does not exist |

Serve-outcome mapping (do this in the service layer):
`FIRST_SERVE -> (1, IN)`, `SECOND_SERVE -> (2, IN)`, `ACE -> (1, ACE)`,
`DOUBLE_FAULT -> (2, DOUBLE_FAULT)`.

## Roadmap

### Phase 0 — Foundations  ✅ done

- `BackEnd/requirements.txt`, `BackEnd/.env.example`, `BackEnd/README.md`
- `FrontEnd/.env.example` + `VITE_API_URL`, typed in `src/vite-env.d.ts`
- `FrontEnd/src/services/apiClient.ts` (base URL, JSON, `ApiError`, auth-token hook)
- `playerService.ts` refactored onto `apiClient` as the reference pattern
- Root `README.md` with run steps for both apps

**Verify:** with the backend running and `.env` filled in, the Players page
loads and adds players against the API.

### Phase 1 — Players

- Backend: add `handedness`, `sex`, `height_cm`, `photo`, `suggested_training`,
  `coach_note` to the `players` table (new migration).
- Frontend: full CRUD in `playerService`; `Player.id` -> `number`; map
  `name`/`surname` <-> `first_name`/`last_name`.
- Remove players from `DataContext`; load from API, mutate then refetch.
- Add `PATCH /players/{id}` for the partial updates the UI does.

### Phase 2 — Matches

- Backend: add the match fields above + a `state` JSON column; pick one status
  vocabulary and map at the edge.
- Frontend: `matchService`; swap matches out of `DataContext`.

### Phase 3 — Live scoring / Points

- Map serve outcomes in `pointService`.
- On each recorded point: `POST /matches/{id}/points` + `PUT` the match `state`.
- Backend: add `DELETE /matches/{id}/points/{point_id}` for Undo.

### Phase 4 — Analytics

- Point `AnalyticsPage` and `PlayerAnalyticsPage` at `/matches/{id}/analytics`
  and `/players/{id}/analytics`.
- Extend `schemas/analytics.py` with fields the UI shows but the API omits
  (second-serve %, match-level rally buckets).
- Expect displayed numbers to shift slightly; align formulas if it matters.

### Phase 5 — Notes & Training Focus

- Decide: wire the existing UI to `/notes` + `/training-focus`, or keep the
  simple string fields on the player and drop those tables.
- The `/notes` sidebar link is currently dead (no route in `AppRouter`).

### Phase 6 — Auth

- Backend: `users` table, `/auth/register`, `/auth/login` (returns JWT),
  `Depends(get_current_user)` on the routers, add auth deps to
  `requirements.txt` (see commented block).
- Frontend: store the token under `matchpoint_token` (already read by
  `apiClient`), real `ProtectedRoute`, wire `LoginPage` / `SignupPage` to the
  API instead of the `AuthContext` stub.

## Suggested team split

Phase 0 is one person and blocks everyone. After that the slices are largely
independent — one owner per slice (Players / Matches / Points+Live / Analytics /
Notes / Auth), each touching one backend module and one frontend service.

## New endpoints needed regardless

- `DELETE /matches/{id}/points/{point_id}` — Undo
- `PATCH /players/{id}` and `PATCH /matches/{id}` — partial updates
- `/auth/*` — authentication

## Cleanup noted

- `BackEnd/matchpoint.db` is a stale SQLite file (the app uses PostgreSQL now);
  remove it from tracking.
