/* =========================================================
   TechBridge Task Management API
   Node.js + Express

   GET  /api/health         Is the server running?
   GET  /api/tasks          Get all tasks
   GET  /api/tasks/:id      Get one task
   PUT  /api/tasks/:id      Update a task's status
   POST /api/tasks/reset    Put all tasks back to their starting status

   The server also serves the website from the ../frontend folder,
   so http://localhost:3000/dashboard.html works out of the box.
   ========================================================= */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, "data", "tasks.json");
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");
const VALID_STATUSES = ["completed", "in-progress", "not-started"];

// ---------- Task data ----------
// Read the file into memory when the server starts. Updates change this
// in-memory copy, so restarting the server returns tasks to tasks.json.
function readTasksFromFile() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
let tasks = readTasksFromFile();

// ---------- Middleware ----------
app.use(express.json());

// Allow the page to call the API even when it is opened from another
// address (for example a VS Code Live Server on port 5500).
app.use(function (req, res, next) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, PUT, POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Print each API request in the terminal
app.use("/api", function (req, res, next) {
  console.log(new Date().toLocaleTimeString() + "  " + req.method + " " + req.originalUrl);
  next();
});

// ---------- Helpers ----------
function findTask(idText) {
  const id = Number(idText);
  if (!Number.isInteger(id)) {
    return null;
  }
  return tasks.find(function (task) { return task.id === id; }) || null;
}

// ---------- API endpoints ----------

// Health check: lets the dashboard show "Backend Status: Connected"
app.get("/api/health", function (req, res) {
  res.json({ status: "ok" });
});

// GET /api/tasks  ->  all tasks
app.get("/api/tasks", function (req, res) {
  res.json(tasks);
});

// POST /api/tasks/reset  ->  restore the starting data
app.post("/api/tasks/reset", function (req, res) {
  tasks = readTasksFromFile();
  res.json(tasks);
});

// GET /api/tasks/:id  ->  one task
app.get("/api/tasks/:id", function (req, res) {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.json(task);
});

// PUT /api/tasks/:id  ->  update a task's status
// Body example: { "status": "completed" }
app.put("/api/tasks/:id", function (req, res) {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  const status = req.body && req.body.status;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: "Invalid status. Use one of: " + VALID_STATUSES.join(", ")
    });
  }

  task.status = status;
  res.json(task);
});

// Any other /api address
app.use("/api", function (req, res) {
  res.status(404).json({ error: "Endpoint not found" });
});

// ---------- Serve the website ----------
app.use(express.static(FRONTEND_DIR));

// ---------- Error handling ----------
app.use(function (err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

// ---------- Start ----------
app.listen(PORT, function () {
  console.log("TechBridge API running at http://localhost:" + PORT);
  console.log("Dashboard:           http://localhost:" + PORT + "/dashboard.html");
});
