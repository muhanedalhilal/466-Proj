# 466-Proj — Project Management System

A small MS Project–style app: enter tasks and resources, assign resources to tasks,
and view read-only reports including cost per task and total project cost.

- **Frontend:** React 18 + Vite (`src/`)
- **Backend:** Python, FastAPI (`backend/`)
- **Database:** SQLite through SQLAlchemy — a single file, `backend/pms.db`, created automatically

## Running it

You need Node.js and Python 3.10+. Run the backend and the frontend in two terminals.

### 1. Backend (port 8001)

```powershell
cd backend
python -m venv venv
venv\Scripts\python.exe -m pip install -r requirements.txt
venv\Scripts\python.exe -m app.seed
venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app --port 8001
```

`app.seed` loads the sample data from the assignment document (2 tasks, 3 resources).
Run `venv\Scripts\python.exe -m app.seed --reset` to wipe the database and reload it.

API docs to try every endpoint: http://localhost:8001/docs

> If importing SQLAlchemy fails with *"An Application Control policy has blocked this
> file"*, Windows is blocking its compiled speed-ups. Reinstall it as pure Python:
> ```powershell
> $env:DISABLE_SQLALCHEMY_CEXT = "1"
> venv\Scripts\python.exe -m pip install --force-reinstall --no-deps --no-binary sqlalchemy sqlalchemy
> ```

### 2. Frontend (port 5173)

```powershell
npm install
npm run dev
```

Vite forwards every `/api/...` request to the backend on port 8001 (see `vite.config.js`).

## Database tables

| Table | Columns |
|---|---|
| `tasks` | id, name, duration (days), start_date, finish_date |
| `resources` | id, name, type (Work / Material / Cost), rate, cost_use |
| `allocations` | id, task_id → tasks, resource_id → resources (each pair only once) |

Deleting a task or resource also deletes its allocations.

## API

| Method | Path | |
|---|---|---|
| GET, POST | `/api/tasks` | list / create |
| PUT, DELETE | `/api/tasks/{id}` | update / delete |
| GET, POST | `/api/resources` | list / create |
| PUT, DELETE | `/api/resources/{id}` | update / delete |
| GET, POST | `/api/allocations` | list / assign a resource to a task |
| DELETE | `/api/allocations/{id}` | remove an assignment |
| GET | `/api/reports/costs` | cost of each task and the project total |

## Cost rules

Calculated in `backend/app/costs.py`:

- **Work:** duration (days) × 8 h × rate ($/hr) + cost/use
- **Material:** rate + cost/use
- **Cost:** cost/use, charged **once per project** — on the earliest task the resource
  is assigned to (e.g. a laptop is bought once, not per task)

With the sample data: task 1 = $600 + $1,000 + $1 = **$1,601**, task 2 = **$720**,
project total = **$2,321**, matching the assignment document.
