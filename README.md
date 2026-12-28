# TechBridge Task Management (Task 7)

Frontend (HTML, CSS, JavaScript) + Backend (Node.js, Express) + task data (JSON).

## Run it
```
cd backend
npm install
npm start
```
Open http://localhost:3000/dashboard.html (Express also serves the frontend).
If you open the frontend with Live Server instead, keep the backend running on port 3000.

## API
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/tasks | Get all tasks |
| GET | /api/tasks/:id | Get one task |
| PUT | /api/tasks/:id | Update a task's status (`completed`, `in-progress`, `not-started`) |
| POST | /api/tasks/reset | Reset all tasks to the starting data |
| GET | /api/health | Check the server is running (Backend Status) |

Errors: unknown task -> 404, invalid status -> 400.
Changes are kept in memory; restarting the server resets tasks to `data/tasks.json`.
