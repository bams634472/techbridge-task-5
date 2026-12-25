/* =========================================================
   TechBridge — Intern Dashboard (Task 6)
   Plain JavaScript. Task cards, progress, filters, the details
   modal and the Technology Explorer are all built from data.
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

const STORAGE_KEY = "techbridge-dashboard-progress";
const CHALLENGE_COUNT = 8;   // number of challenges in the Task 5 Challenge Hub

// ---------- DATA: the 8 internship tasks (array of objects) ----------
// Sample intern: Web Development track. Days and descriptions are the official ones.
const defaultTasks = [
  { number: 1, title: "Build the TechBridge Homepage", day: 1, difficulty: "Beginner",
    description: "Create the first version of the TechBridge website using HTML and CSS.", status: COMPLETED },
  { number: 2, title: "Build the TechBridge Programs Experience", day: 4, difficulty: "Beginner",
    description: "Create a Programs experience presenting TechBridge's available learning programs.", status: COMPLETED },
  { number: 3, title: "Build the Internship Tasks Experience", day: 8, difficulty: "Beginner → Intermediate",
    description: "Create an interface that presents the TechBridge internship tasks and helps users understand the internship journey.", status: COMPLETED },
  { number: 4, title: "Build an Interactive Internship Roadmap", day: 11, difficulty: "Beginner → Intermediate",
    description: "Use JavaScript to allow visitors to switch between the Data Analytics and Web Development internship tracks.", status: IN_PROGRESS },
  { number: 5, title: "Build the Intern Registration Experience", day: 15, difficulty: "Intermediate",
    description: "Create a professional registration and onboarding interface for TechBridge interns.", status: NOT_STARTED },
  { number: 6, title: "Build the Task Submission System", day: 19, difficulty: "Intermediate",
    description: "Create an interface through which interns can prepare and submit their task work.", status: NOT_STARTED },
  { number: 7, title: "Build the Intern Dashboard", day: 22, difficulty: "Intermediate",
    description: "Create a dashboard where an intern can view their profile, progress, tasks and submissions.", status: NOT_STARTED },
  { number: 8, title: "Build the Complete TechBridge Internship Platform", day: 26, difficulty: "Intermediate",
    description: "Combine the different components created during the internship into a complete TechBridge platform.", status: NOT_STARTED }
];

// ---------- DATA: Modern Web Technologies (objects) ----------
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
    details: "The backend stores data in databases, handles logins and applies the rules of the application. The frontend (what the user sees in the browser) connects to it by sending requests, usually to an API, and the backend sends back data, often as JSON, for the frontend to display.",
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
let tasks = loadTasks();
let currentFilter = "all";
let openTaskNumber = null;
let lastTrigger = null;
let toastTimer = null;

// ---------- Page elements ----------
const grid = document.getElementById("task-grid");
const emptyEl = document.getElementById("task-empty");
const modal = document.getElementById("task-modal");
const toast = document.getElementById("toast");

// ---------- Saving and loading progress (Local Storage) ----------
function loadTasks() {
  const fresh = defaultTasks.map(function (task) { return Object.assign({}, task); });
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length === fresh.length) {
      const valid = saved.every(function (s) { return statusLabels[s]; });
      if (valid) {
        fresh.forEach(function (task, i) { task.status = saved[i]; });
      }
    }
  } catch (error) {
    // Storage unavailable: the dashboard still works, it just won't remember progress.
  }
  return fresh;
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.map(function (t) { return t.status; })));
  } catch (error) { /* ignore */ }
}

// ---------- Small helpers ----------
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

function findTask(number) {
  return tasks.find(function (task) { return task.number === number; });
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
  toastTimer = setTimeout(function () { toast.hidden = true; }, 3200);
}

// ---------- Progress section ----------
function updateProgress() {
  const total = tasks.length;
  const done = countByStatus(COMPLETED);
  const remaining = total - done;
  const percent = (done / total) * 100;

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-completed").textContent = done;
  document.getElementById("stat-remaining").textContent = remaining;
  document.getElementById("progress-count").textContent = done + " / " + total;
  document.getElementById("progress-percent").textContent = formatPercent(percent);
  document.getElementById("progress-remaining").textContent =
    remaining + (remaining === 1 ? " task remaining" : " tasks remaining");
  document.getElementById("progress-fill").style.width = percent + "%";

  const bar = document.getElementById("progress-bar");
  bar.setAttribute("aria-valuenow", Math.round(percent));
  bar.setAttribute("aria-valuetext", formatPercent(percent) + " complete");

  document.getElementById("celebrate").hidden = done !== total;

  // Filter chip counts
  document.querySelector('[data-count="all"]').textContent = total;
  [COMPLETED, IN_PROGRESS, NOT_STARTED].forEach(function (status) {
    document.querySelector('[data-count="' + status + '"]').textContent = countByStatus(status);
  });
}

// ---------- Welcome section: internship status + current task ----------
function updateWelcome() {
  const done = countByStatus(COMPLETED);
  const started = countByStatus(IN_PROGRESS);
  const pill = document.getElementById("internship-status");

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

  const box = document.getElementById("current-task");
  const current = getCurrentTask();

  if (!current) {
    box.innerHTML =
      '<p class="current-title">All tasks completed</p>' +
      '<p class="current-desc">You have completed all 8 internship tasks. Well done!</p>' +
      '<a href="challenges.html" class="btn btn-primary btn-sm">Keep practising in the Challenge Hub</a>';
    return;
  }

  const label = current.status === IN_PROGRESS ? "Continue Task" : "Start Task";
  box.innerHTML =
    '<p class="current-num">Task ' + current.number + ' · Day ' + current.day + "</p>" +
    '<p class="current-title">' + current.title + "</p>" +
    '<p class="current-desc">' + current.description + "</p>" +
    '<button type="button" class="btn btn-primary btn-sm" data-action="continue" data-number="' + current.number + '">' + label + "</button>";
}

// ---------- Task cards ----------
function buttonsFor(task) {
  let html = "";
  if (task.status === NOT_STARTED) {
    html += '<button type="button" class="btn btn-outline btn-sm" data-action="start" data-number="' + task.number + '">Start Task</button>';
  }
  if (task.status !== COMPLETED) {
    html += '<button type="button" class="btn btn-primary btn-sm" data-action="complete" data-number="' + task.number + '">Mark as Completed</button>';
  } else {
    html += '<button type="button" class="btn btn-outline btn-sm" data-action="reopen" data-number="' + task.number + '">Undo</button>';
  }
  return html;
}

function createTaskCard(task, index) {
  const card = document.createElement("article");
  card.className = "dtask is-" + task.status;
  card.id = "dtask-" + task.number;
  card.style.setProperty("--i", index);

  card.innerHTML =
    '<div class="dtask-top">' +
      '<p class="task-num">Task ' + task.number + "</p>" +
      '<span class="task-state state-' + task.status + '">' + statusLabels[task.status] + "</span>" +
    "</div>" +
    "<h3>" + task.title + "</h3>" +
    "<p>" + task.description + "</p>" +
    '<p class="dtask-day">Day ' + task.day + " · " + task.difficulty + "</p>" +
    '<div class="dtask-actions">' +
      '<button type="button" class="btn btn-ghost-dark btn-sm" data-action="view" data-number="' + task.number + '">View Task<span class="sr-only">: ' + task.title + "</span></button>" +
      buttonsFor(task) +
    "</div>";
  return card;
}

function renderTasks() {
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

// ---------- Changing a task's status ----------
function setStatus(number, status) {
  const task = findTask(number);
  if (!task || task.status === status) { return; }
  task.status = status;
  saveTasks();
  refreshAll();

  if (status === COMPLETED) {
    const done = countByStatus(COMPLETED);
    showToast("Task " + number + " completed. " + done + " of " + tasks.length + " done (" + formatPercent(done / tasks.length * 100) + ").");
  } else if (status === IN_PROGRESS) {
    showToast("Task " + number + " is now in progress.");
  }
  if (openTaskNumber === number) { fillModal(task); }
}

function resetProgress() {
  tasks = defaultTasks.map(function (task) { return Object.assign({}, task); });
  saveTasks();
  currentFilter = "all";
  updateFilterChips();
  refreshAll();
  if (modal.open) { modal.close(); }
  showToast("Progress reset to the starting example.");
}

// ---------- Filters ----------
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

// ---------- View Task (modal) ----------
function fillModal(task) {
  const status = document.getElementById("tm-status");
  status.textContent = statusLabels[task.status];
  status.className = "task-state state-" + task.status;

  const level = getLevel(task.difficulty);
  const levelEl = document.getElementById("tm-level");
  levelEl.className = "level-badge lv-" + level;
  levelEl.innerHTML = '<span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + task.difficulty;

  document.getElementById("tm-num").textContent = "Task " + task.number;
  document.getElementById("tm-title").textContent = task.title;
  document.getElementById("tm-desc").textContent = task.description;
  document.getElementById("tm-day").textContent = "Day " + task.day + " of the 30-day internship";
  document.getElementById("tm-difficulty").textContent = task.difficulty;
  document.getElementById("tm-actions").innerHTML = buttonsFor(task) +
    '<button type="button" class="btn btn-outline btn-sm" data-action="close">Close</button>';
}

function openTask(number, trigger) {
  const task = findTask(number);
  if (!task) { return; }
  openTaskNumber = number;
  lastTrigger = trigger || null;
  fillModal(task);
  modal.showModal();
  document.body.classList.add("modal-open");
}

// ---------- Technology Explorer ----------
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

  // Backend has extra content: popular backend technologies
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

// ---------- Event listeners ----------
// All task buttons (cards, current-task box and modal) share one handler
document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-action]");
  if (!button) { return; }
  const number = Number(button.dataset.number);

  switch (button.dataset.action) {
    case "view":     openTask(number, button); break;
    case "continue": openTask(number, button); break;
    case "start":    setStatus(number, IN_PROGRESS); break;
    case "complete": setStatus(number, COMPLETED); break;
    case "reopen":   setStatus(number, IN_PROGRESS); break;
    case "close":    modal.close(); break;
  }
});

// Filters
document.getElementById("task-filters").addEventListener("click", function (event) {
  const chip = event.target.closest(".ch-chip");
  if (chip) { setFilter(chip.dataset.filter); }
});
document.getElementById("show-all").addEventListener("click", function () { setFilter("all"); });
document.getElementById("reset-progress").addEventListener("click", resetProgress);

// Modal: close button, click outside, and cleanup
document.getElementById("tm-close").addEventListener("click", function () { modal.close(); });
modal.addEventListener("click", function (event) {
  if (event.target === modal) { modal.close(); }
});
modal.addEventListener("close", function () {
  document.body.classList.remove("modal-open");
  openTaskNumber = null;
  if (lastTrigger && document.contains(lastTrigger)) { lastTrigger.focus(); }
});

// Technology tabs (click + arrow keys)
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

// ---------- Start ----------
document.getElementById("hub-count").textContent = CHALLENGE_COUNT;
refreshAll();
renderTech("nextjs");
