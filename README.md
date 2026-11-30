# Technical Test: Todo App

Todo list with a FastAPI backend, a React + TypeScript frontend (Vite) and Postgres.

## Running it

The easy way is Docker Compose:

```bash
docker compose up
```

That starts Postgres, the backend and the frontend. The backend runs the migrations and, if the table is empty, seeds it with `backend/scripts/todos.json`.

- App: http://localhost:5173
- API: http://localhost:8000 (docs at http://localhost:8000/docs)

To start again from an empty database: `docker compose down -v`.

### Without Docker

You still need Postgres, so either start only that one from Compose or use your own:

```bash
docker compose up -d postgres
```

Backend, with [uv](https://docs.astral.sh/uv/):

```bash
cd backend
uv sync
source .venv/bin/activate
export DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/todolist
alembic upgrade head
python -m scripts.seed_db
```

Then, in the same terminal (`npm run dev` also starts the backend, so it needs the venv and `DATABASE_URL`):

```bash
cd ../frontend
npm install
npm run dev
```

The frontend takes the API URL from `VITE_API_URL` in `frontend/.env`.

## Checks

Backend tests need Postgres on localhost:5432 (the Compose one is fine). They create a `todolist_test` database and drop it when they finish.

```bash
cd backend
uv run pytest
```

Pre-commit runs ruff and pyright on the backend before each commit:

```bash
cd backend
uv run pre-commit install
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## API

- `GET /health`
- `GET /todos`
- `POST /todos` returns 201
- `PATCH /todos/{id}` only changes the fields you send
- `DELETE /todos/{id}` returns 204

## Notes

- Titles are capped at 200 characters and descriptions at 500, in the API and in the database too.
- Schema changes are Alembic migrations in `backend/alembic/versions`.
- Delete is a soft delete: the row gets a `deleted_at` date and the API stops returning it.
- In the UI, a delete waits 5 seconds before calling the API, so it can be undone from the toast.
