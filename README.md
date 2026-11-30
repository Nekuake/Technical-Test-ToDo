# Technical Test: Todo App

Todo list with a FastAPI backend and a React + TypeScript frontend (Vite).

## Running it

The easy way is Docker Compose:

```bash
docker compose up
```

- App: http://localhost:5173
- API: http://localhost:8000

## Checks

Pre-commit runs ruff and pyright on the backend before each commit:

```bash
cd backend
uv run pre-commit install
```
