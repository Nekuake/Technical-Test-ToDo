# Technical Test - Todo App (FastAPI + Vite)

## Objectives

You will work on a set of improvements to the existing application. Each task is designed to test your skills in both backend and frontend development. The application is a simple Todo list manager, where users can add, delete, and mark tasks as completed. The backend is built with FastAPI and the frontend uses Vite with React and TypeScript.
The goal is to demonstrate your understanding of the codebase and your ability to implement new features.

### Tasks

1. **Set up tooling**
   Catch style, type and regression errors before each commit.
   - [x] Add pre-commit hooks that run `ruff check`, `ruff format` and `pyright` on the backend.
   - [x] Set up `pytest` with FastAPI's `TestClient` against a test database.

2. **Refactor the backend**
   Prepare the API to grow with clear models, routing and status codes.
   - [x] Use separate Pydantic models for create, update and read.
   - [x] Move endpoints to an `APIRouter` and data access to a `TodoRepository`.
   - [x] Return `201` on create, `204` on delete, `404` for unknown ids and `422` for empty titles.

3. **Move storage to Postgres**
   Replace the JSON file with the database already running in Docker Compose.
   - [x] Implement `TodoRepository` on the Postgres service, with server-assigned IDs.
   - [ ] Seed the database from `todos.json`, filling missing `description: ""` and `favorite: false`.

4. **Implement task completion status functionality**
   You can select a task as completed, but the status is not saved in the backend.
   - [x] Add a `PATCH /todos/{id}` endpoint that sets the sent values (e.g. `{"completed": true}`) instead of toggling.
   - [x] Save the status in the backend and display it in the frontend.

5. **Implement delete task functionality**
   Allow users to delete individual todos from the list, both in the backend and frontend.
   - [x] Implement the backend API endpoint to handle task deletion.
   - [ ] Add a delete button next to each task in the UI.

6. **Refactor the frontend**
   Remove duplicated markup and hardcoded values.
   - [ ] Use the existing `TodoForm`, `TodoList` and `TodoItem` components in `App.tsx` instead of duplicating their markup.
   - [ ] Read the API base URL from `import.meta.env`.
   - [ ] Handle errors in `createTodo` and clear the input after adding.

7. **Auto-load Tasks**
   The application should automatically fetch the todo list when:
   - [ ] The page loads.
   - [ ] The user adds a new task.
   - [ ] The user deletes a task.
   - [ ] The user marks a task as completed.

8. **Add Descriptions and Favorite Tasks Section**
   - [ ] Add a description field to each task.
   - [ ] Introduce the concept of a `favorite` task as one boolean, updatable through `PATCH`.
   - [ ] Add a way to mark/unmark tasks as favorite.
   - [ ] Display favorite tasks in a separate section of the UI, as a filtered view of the same list.

9. **Verify**
   Confirm the app behaves correctly end to end.
   - [ ] Test that 50 parallel creates result in exactly 50 todos.
   - [ ] Make `npm run build` and `npm run lint` pass with zero errors.
   - [ ] Check that the OpenAPI schema at `/docs` matches `todo.d.ts` field for field.

10. **Create a README**
    Document how to set up and run the project.
    - [ ] Write a clear and concise README for this project.
    - [ ] Check that a fresh clone runs by following only the README.

## How to run the project

- **Backend:** FastAPI (Python)
- **Frontend:** Vite + React + TypeScript

### Option A: Docker Compose (recommended)

1. From the project root, start Postgres, the backend and the frontend:

   ```bash
   docker compose up
   ```

### Option B: Run locally

1. Install [uv](https://docs.astral.sh/uv/), then create the virtual environment and install the backend dependencies:

   ```bash
   cd backend
   uv sync
   source .venv/bin/activate  # On Windows use `.venv\Scripts\activate`
   ```

2. Install the dependencies for the frontend:

   ```bash
   cd frontend
   npm install
   ```

3. Run the application (with the backend virtual environment still active):

   ```bash
   npm run dev
   ```

### Then

1. Open your browser and navigate to `http://localhost:5173` to see the application.

2. Click on the **Load Tasks** button to fetch the initial list of tasks from the backend.

## How to Send Your Solution

You can send us your solution in two different ways:

- Create a public repository on GitHub and push your code there. Share the link with us.
- Create a zip file of the project and send it to us via email.

---

Good luck! If you have any questions, feel free to ask.
