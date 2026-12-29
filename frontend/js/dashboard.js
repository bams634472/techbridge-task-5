/* =========================================================
   TechBridge — Intern Dashboard (Task 7: connected to the API)
   Tasks now come from the Node.js + Express backend using fetch().
   ========================================================= */

// ---------- Constants ----------
const COMPLETED = "completed";
const IN_PROGRESS = "in-progress";
const NOT_STARTED = "not-started";

const statusLabels = {
  "completed": "Completed",
  "in-progress": "In Progress",
  "not-started": "Not Started"
};

const CHALLENGE_COUNT = 8;   // number of challenges in the Challenge Hub (Task 5)
const HEALTH_CHECK_MS = 6000;

// Use the page's origin when deployed; local static previews call the local API.
const isLocalPreview = window.location.protocol === "file:"
  || (["localhost", "127.0.0.1"].includes(window.location.hostname)
    && window.location.port !== "3000");
const API_BASE = isLocalPreview ? "http://localhost:3000" : "";

// ---------- DATA: Modern Web Technologies (static content) ----------
const technologies = {
  nextjs: {
    name: "Next.js",
    summary: "Next.js is a React framework used for building modern web applications.",
    details: "It adds features on top of React such as page routing, server-side rendering and static page generation, so pages can load quickly and be found by search engines.",
    usedFor: ["Business and company websites", "Online shops", "Dashboards and web apps", "Content-heavy sites such as blogs"],
    url: "https://nextjs.org"
  },
  vue: {
    name: "Vue.js",
    summary: "Vue.js is a JavaScript framework for building user interfaces.",
    details: "Developers build pages from small reusable components, and Vue keeps the screen up to date when the data changes. It is often described as approachable and easy to start with.",
    usedFor: ["Interactive interfaces and widgets", "Single-page applications", "Admin panels and dashboards", "Adding interactivity to existing pages"],
    url: "https://vuejs.org"
  },
  angular: {
    name: "Angular",
    summary: "Angular is a TypeScript-based framework for building large web applications.",
    details: "It is a complete framework that includes routing, forms and tools for organising big codebases, which is why it is common where many developers work on the same product.",
    usedFor: ["Large business and enterprise applications", "Complex dashboards and internal tools", "Projects with big teams that need a strict structure"],
    url: "https://angular.dev"
  },
  backend: {
    name: "Backend Development",
    summary: "Backend development is the part of a website that runs on a server, out of the user's sight.",
    details: "The backend stores data in databases, handles logins and applies the rules of the application. The frontend (what the user sees in the browser) connects to it by sending requests, usually to an API, and the backend sends back data, often as JSON, for the frontend to display. This dashboard now works exactly like that.",
    usedFor: ["Saving and loading data", "User accounts and logins", "Processing forms and submissions", "Providing APIs for the frontend"],
    url: "https://developer.mozilla.org/en-US/docs/Learn/Server-side",
    technologies: [
      { name: "Node.js", text: "Lets developers run JavaScript on the server." },
      { name: "Express.js", text: "A small framework for Node.js used to build web servers and APIs." },
      { name: "Django", text: "A Python framework that includes many built-in features for building full web applications." },
      { name: "Flask", text: "A lightweight Python framework, popular for simple apps and APIs." },
      { name: "Laravel", text: "A PHP framework known for clean structure and built-in tools." },
      { name: ".NET", text: "Microsoft's platform for building web applications, commonly with C#." }
    ]
  }
};

// ---------- Variables (state) ----------
let tasks = [];                 // filled from the API
let tasksLoaded = false;
let currentFilter = "all";
let openTaskNumber = null;
let lastTrigger = null;
let toastTimer = null;
let requestInProgress = false;  // stops double-clicks while a request is running

// ---------- Page elements ----------
const grid = document.getElementById("task-grid");
const emptyEl = document.getElementById("task-empty");
const stateBox = document.getElementById("task-state");
const modal = document.getElementById("task-modal");
const toast = document.getElementById("toast");
const backendStatus = document.getElementById("backend-status");
const backendStatusText = document.getElementById("backend-status-text");

// =========================================================
// API helpers
// =========================================================

// Send a request to the backend and return the JSON it sends back.
async function apiRequest(path, options) {
  const settings = Object.assign({ headers: { "Content-Type": "application/json" } }, options);
  const response = await fetch(API_BASE + path, settings);   // rejects if the server can't be reached

  let data = null;
  try { data = await response.json(); } catch (error) { /* no JSON body */ }

  if (!response.ok) {
    const message = data && data.error ? data.error : "Request failed (" + response.status + ")";
    throw new Error(message);
  }
  return data;
}

function setBackendStatus(state) {
  const labels = { connected: "Connected", offline: "Offline", checking: "Checking…" };
  backendStatus.setAttribute("data-state", state);
  backendStatusText.textContent = labels[state];
}

// =========================================================
// Small helpers
// =========================================================
function countByStatus(status) {
  return tasks.filter(function (task) { return task.status === status; }).length;
}

function formatPercent(value) {
  return (Math.round(value * 10) / 10) + "%";
}

function getLevel(difficulty) {
  if (difficulty === "Beginner") { return 1; }
  if (difficulty === "Beginner → Intermediate") { return 2; }
  return 3;
}

function findTask(id) {
  return tasks.find(function (task) { return task.id === id; });
}

function getCurrentTask() {
  // The task in progress, otherwise the next one not yet started
  return tasks.find(function (t) { return t.status === IN_PROGRESS; }) ||
         tasks.find(function (t) { return t.status === NOT_STARTED; }) || null;
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.hidden = true; }, 3600);
}

// =========================================================
// Loading and error states
// =========================================================
function showLoading() {
  stateBox.hidden = false;
  stateBox.className = "state-box";
  stateBox.innerHTML = '<div class="spinner" aria-hidden="true"></div><p>Loading tasks...</p>';
  grid.hidden = true;
  emptyEl.hidden = true;
}

function showLoadError() {
  stateBox.hidden = false;
  stateBox.className = "state-box is-error";
  stateBox.innerHTML =
    "<h3>Unable to load tasks.</h3>" +
    "<p>Please check your connection or try again.</p>" +
    '<p class="state-hint">Make sure the backend is running: <code>npm start</code> inside the <code>backend</code> folder.</p>' +
    '<button type="button" class="btn btn-primary btn-sm" id="retry-load">Try again</button>';
  grid.hidden = true;
  emptyEl.hidden = true;
  document.getElementById("retry-load").addEventListener("click", loadTasks);
}

function hideState() {
  stateBox.hidden = true;
}

// =========================================================
// Loading the tasks from the API
// =========================================================
async function loadTasks() {
  showLoading();
  setBackendStatus("checking");
  try {
    tasks = await apiRequest("/api/tasks");
    tasksLoaded = true;
    setBackendStatus("connected");
    hideState();
    refreshAll();
  } catch (error) {
    tasks = [];
    tasksLoaded = false;
    setBackendStatus("offline");
    showLoadError();
    updateProgress();
    updateWelcome();
  }
}

// Check the backend every few seconds. If it comes back, load the tasks again.
async function checkBackend() {
  try {
    await apiRequest("/api/health");
    setBackendStatus("connected");
    if (!tasksLoaded) { loadTasks(); }
  } catch (error) {
    setBackendStatus("offline");
  }
}

// =========================================================
// Progress section
// =========================================================
function updateProgress() {
  const total = tasks.length;
  const done = countByStatus(COMPLETED);
  const remaining = total - done;
  const percent = total === 0 ? 0 : (done / total) * 100;
  const bar = document.getElementById("progress-bar");

  if (!tasksLoaded) {
    // No data yet: show dashes instead of misleading zeros
    ["stat-total", "stat-completed", "stat-remaining"].forEach(function (id) {
      document.getElementById(id).textContent = "–";
    });
    document.getElementById("progress-count").textContent = "– / –";
    document.getElementById("progress-percent").textContent = "–";
    document.getElementById("progress-remaining").textContent = "Waiting for the backend…";
    document.getElementById("progress-fill").style.width = "0%";
    bar.setAttribute("aria-valuenow", 0);
    document.getElementById("celebrate").hidden = true;
    ["all", COMPLETED, IN_PROGRESS, NOT_STARTED].forEach(function (key) {
      document.querySelector('[data-count="' + key + '"]').textContent = "–";
    });
    return;
  }

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-completed").textContent = done;
  document.getElementById("stat-remaining").textContent = remaining;
  document.getElementById("progress-count").textContent = done + " / " + total;
  document.getElementById("progress-percent").textContent = formatPercent(percent);
  document.getElementById("progress-remaining").textContent =
    remaining + (remaining === 1 ? " task remaining" : " tasks remaining");
  document.getElementById("progress-fill").style.width = percent + "%";
  bar.setAttribute("aria-valuenow", Math.round(percent));
  bar.setAttribute("aria-valuetext", formatPercent(percent) + " complete");
  document.getElementById("celebrate").hidden = done !== total;

  document.querySelector('[data-count="all"]').textContent = total;
  [COMPLETED, IN_PROGRESS, NOT_STARTED].forEach(function (status) {
    document.querySelector('[data-count="' + status + '"]').textContent = countByStatus(status);
  });
}

// =========================================================
// Welcome section: internship status + current task
// =========================================================
function updateWelcome() {
  const pill = document.getElementById("internship-status");
  const box = document.getElementById("current-task");

  if (!tasksLoaded) {
    pill.textContent = "Unavailable";
    pill.setAttribute("data-state", "unknown");
    box.innerHTML = '<p class="current-desc">Your current task will appear here once the tasks have loaded.</p>';
    return;
  }

  const done = countByStatus(COMPLETED);
  const started = countByStatus(IN_PROGRESS);
  let state;
  if (done === tasks.length) {
    state = COMPLETED;
  } else if (done === 0 && started === 0) {
    state = NOT_STARTED;
  } else {
    state = IN_PROGRESS;
  }
  pill.textContent = statusLabels[state];
  pill.setAttribute("data-state", state);

  const current = getCurrentTask();
  if (!current) {
    box.innerHTML =
      '<p class="current-title">All tasks completed</p>' +
      '<p class="current-desc">You have completed all ' + tasks.length + ' internship tasks. Well done!</p>' +
      '<a href="challenges.html" class="btn btn-primary btn-sm">Keep practising in the Challenge Hub</a>';
    return;
  }

  const label = current.status === IN_PROGRESS ? "Continue Task" : "Start Task";
  box.innerHTML =
    '<p class="current-num">Task ' + current.id + ' · Day ' + current.day + "</p>" +
    '<p class="current-title">' + current.title + "</p>" +
    '<p class="current-desc">' + current.description + "</p>" +
    '<button type="button" class="btn btn-primary btn-sm" data-action="continue" data-number="' + current.id + '">' + label + "</button>";
}

// =========================================================
// Task cards (built from the API data)
// =========================================================
function buttonsFor(task) {
  let html = "";
  if (task.status === NOT_STARTED) {
    html += '<button type="button" class="btn btn-outline btn-sm" data-action="start" data-number="' + task.id + '">Start Task</button>';
  }
  if (task.status !== COMPLETED) {
    html += '<button type="button" class="btn btn-primary btn-sm" data-action="complete" data-number="' + task.id + '">Mark as Completed</button>';
  } else {
    html += '<button type="button" class="btn btn-outline btn-sm" data-action="reopen" data-number="' + task.id + '">Undo</button>';
  }
  return html;
}

function createTaskCard(task, index) {
  const card = document.createElement("article");
  card.className = "dtask is-" + task.status;
  card.id = "dtask-" + task.id;
  card.style.setProperty("--i", index);

  card.innerHTML =
    '<div class="dtask-top">' +
      '<p class="task-num">Task ' + task.id + "</p>" +
      '<span class="task-state state-' + task.status + '">' + statusLabels[task.status] + "</span>" +
    "</div>" +
    "<h3>" + task.title + "</h3>" +
    "<p>" + task.description + "</p>" +
    '<p class="dtask-day">Day ' + task.day + " · " + task.difficulty + "</p>" +
    '<div class="dtask-actions">' +
      '<button type="button" class="btn btn-ghost-dark btn-sm" data-action="view" data-number="' + task.id + '">View Task<span class="sr-only">: ' + task.title + "</span></button>" +
      buttonsFor(task) +
    "</div>";
  return card;
}

function renderTasks() {
  if (!tasksLoaded) { return; }

  const visible = tasks.filter(function (task) {
    return currentFilter === "all" || task.status === currentFilter;
  });

  grid.innerHTML = "";
  visible.forEach(function (task, index) {
    grid.appendChild(createTaskCard(task, index));
  });
  grid.hidden = visible.length === 0;
  emptyEl.hidden = visible.length !== 0;
}

function refreshAll() {
  updateProgress();
  updateWelcome();
  renderTasks();
}

// =========================================================
// Updating a task (PUT /api/tasks/:id)
// =========================================================
async function setStatus(id, status) {
  if (requestInProgress) { return; }
  requestInProgress = true;
  document.body.classList.add("is-busy");

  try {
    const updated = await apiRequest("/api/tasks/" + id, {
      method: "PUT",
      body: JSON.stringify({ status: status })
    });

    // Replace our copy of the task with the one the server sent back
    tasks = tasks.map(function (task) { return task.id === updated.id ? updated : task; });
    setBackendStatus("connected");
    refreshAll();

    if (updated.status === COMPLETED) {
      const done = countByStatus(COMPLETED);
      showToast("Task " + id + " completed. " + done + " of " + tasks.length + " done (" + formatPercent(done / tasks.length * 100) + ").");
    } else if (updated.status === IN_PROGRESS) {
      showToast("Task " + id + " is now in progress.");
    }
    if (openTaskNumber === id) { fillModal(updated); }
  } catch (error) {
    if (error instanceof TypeError) {
      setBackendStatus("offline");
      showToast("Unable to reach the backend. Your change was not saved.");
    } else {
      showToast("Could not update the task: " + error.message);
    }
  } finally {
    requestInProgress = false;
    document.body.classList.remove("is-busy");
  }
}

// POST /api/tasks/reset
async function resetProgress() {
  if (requestInProgress) { return; }
  requestInProgress = true;
  try {
    tasks = await apiRequest("/api/tasks/reset", { method: "POST" });
    tasksLoaded = true;
    currentFilter = "all";
    updateFilterChips();
    setBackendStatus("connected");
    hideState();
    refreshAll();
    if (modal.open) { modal.close(); }
    showToast("Progress reset to the starting example.");
  } catch (error) {
    setBackendStatus("offline");
    showToast("Unable to reach the backend. Progress was not reset.");
  } finally {
    requestInProgress = false;
  }
}

// =========================================================
// Filters (work on the tasks received from the API)
// =========================================================
function updateFilterChips() {
  document.querySelectorAll("#task-filters .ch-chip").forEach(function (chip) {
    chip.setAttribute("aria-pressed", chip.dataset.filter === currentFilter ? "true" : "false");
  });
}

function setFilter(filter) {
  currentFilter = filter;
  updateFilterChips();
  renderTasks();
}

// =========================================================
// View Task: asks the API for ONE task (GET /api/tasks/:id)
// =========================================================
function fillModal(task) {
  const status = document.getElementById("tm-status");
  status.textContent = statusLabels[task.status];
  status.className = "task-state state-" + task.status;

  const level = getLevel(task.difficulty);
  const levelEl = document.getElementById("tm-level");
  levelEl.className = "level-badge lv-" + level;
  levelEl.innerHTML = '<span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + task.difficulty;

  document.getElementById("tm-num").textContent = "Task " + task.id;
  document.getElementById("tm-title").textContent = task.title;
  document.getElementById("tm-desc").textContent = task.description;
  document.getElementById("tm-day").textContent = "Day " + task.day + " of the 30-day internship";
  document.getElementById("tm-difficulty").textContent = task.difficulty;
  document.getElementById("tm-actions").innerHTML = buttonsFor(task) +
    '<button type="button" class="btn btn-outline btn-sm" data-action="close">Close</button>';
}

async function openTask(id, trigger) {
  if (requestInProgress) { return; }
  requestInProgress = true;
  if (trigger) { trigger.setAttribute("aria-busy", "true"); }

  try {
    const task = await apiRequest("/api/tasks/" + id);     // GET /api/tasks/3
    setBackendStatus("connected");
    openTaskNumber = id;
    lastTrigger = trigger || null;
    fillModal(task);
    modal.showModal();
    document.body.classList.add("modal-open");
  } catch (error) {
    if (error instanceof TypeError) { setBackendStatus("offline"); }
    showToast("Unable to load the task details. Please try again.");
  } finally {
    requestInProgress = false;
    if (trigger) { trigger.removeAttribute("aria-busy"); }
  }
}

// =========================================================
// Technology Explorer
// =========================================================
function renderTech(key) {
  const tech = technologies[key];
  if (!tech) { return; }

  document.querySelectorAll(".tech-tab").forEach(function (tab) {
    const selected = tab.dataset.tech === key;
    tab.setAttribute("aria-selected", selected ? "true" : "false");
    tab.setAttribute("tabindex", selected ? "0" : "-1");
  });

  const panel = document.getElementById("tech-panel");
  panel.setAttribute("aria-labelledby", "tech-tab-" + key);

  let html =
    "<h3>" + tech.name + "</h3>" +
    '<p class="tech-summary">' + tech.summary + "</p>" +
    "<p>" + tech.details + "</p>" +
    '<h4>Commonly used for</h4><ul class="check-list">' +
      tech.usedFor.map(function (item) { return "<li>" + item + "</li>"; }).join("") +
    "</ul>";

  if (key === "backend") {
    html += '<h4>Popular backend technologies</h4><div class="backend-grid">' +
      tech.technologies.map(function (t) {
        return '<div class="backend-item"><strong>' + t.name + "</strong><span>" + t.text + "</span></div>";
      }).join("") +
    "</div>";
  }

  html += '<a class="btn btn-primary btn-sm" href="' + tech.url + '" target="_blank" rel="noopener noreferrer">Learn More<span class="sr-only"> about ' + tech.name + " (opens in a new tab)</span></a>";
  panel.innerHTML = html;
}

// =========================================================
// Event listeners
// =========================================================
document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-action]");
  if (!button) { return; }
  const id = Number(button.dataset.number);

  switch (button.dataset.action) {
    case "view":     openTask(id, button); break;
    case "continue": openTask(id, button); break;
    case "start":    setStatus(id, IN_PROGRESS); break;
    case "complete": setStatus(id, COMPLETED); break;
    case "reopen":   setStatus(id, IN_PROGRESS); break;
    case "close":    modal.close(); break;
  }
});

document.getElementById("task-filters").addEventListener("click", function (event) {
  const chip = event.target.closest(".ch-chip");
  if (chip) { setFilter(chip.dataset.filter); }
});
document.getElementById("show-all").addEventListener("click", function () { setFilter("all"); });
document.getElementById("reset-progress").addEventListener("click", resetProgress);

document.getElementById("tm-close").addEventListener("click", function () { modal.close(); });
modal.addEventListener("click", function (event) {
  if (event.target === modal) { modal.close(); }
});
modal.addEventListener("close", function () {
  document.body.classList.remove("modal-open");
  openTaskNumber = null;
  if (lastTrigger && document.contains(lastTrigger)) { lastTrigger.focus(); }
});

const techTabs = Array.from(document.querySelectorAll(".tech-tab"));
techTabs.forEach(function (tab, index) {
  tab.addEventListener("click", function () { renderTech(tab.dataset.tech); });
  tab.addEventListener("keydown", function (event) {
    let target = null;
    if (event.key === "ArrowRight") { target = techTabs[(index + 1) % techTabs.length]; }
    if (event.key === "ArrowLeft") { target = techTabs[(index - 1 + techTabs.length) % techTabs.length]; }
    if (target) {
      renderTech(target.dataset.tech);
      target.focus();
    }
  });
});

// =========================================================
// Start
// =========================================================
document.getElementById("hub-count").textContent = CHALLENGE_COUNT;
renderTech("nextjs");
updateProgress();
updateWelcome();
loadTasks();
setInterval(checkBackend, HEALTH_CHECK_MS);
