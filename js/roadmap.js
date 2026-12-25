/* =========================================================
   TechBridge — Interactive Internship Roadmap (Task 4)
   Plain JavaScript: no frameworks.
   ========================================================= */

// ---------- OBJECTS inside ARRAYS: the official task data ----------
// Each track is an object. Its `tasks` property is an array of task objects.
const tracks = {
  data: {
    name: "Data Analytics",
    tasks: [
      { number: 1, title: "Data Cleaning Basics", day: 1,
        description: "Clean a messy dataset using Google Sheets or Excel. Identify and fix duplicate rows, blank cells, inconsistent formatting, and incorrect data types.",
        difficulty: "Beginner" },
      { number: 2, title: "Formulas & Pivot Tables", day: 4,
        description: "Use spreadsheet formulas and Pivot Tables to answer questions and extract useful insights from a dataset.",
        difficulty: "Beginner" },
      { number: 3, title: "Data Visualization", day: 8,
        description: "Create charts and a simple dashboard that communicate useful insights from a dataset.",
        difficulty: "Beginner → Intermediate" },
      { number: 4, title: "Introduction to SQL", day: 11,
        description: "Practice basic SQL queries and use them to answer real-world questions about data.",
        difficulty: "Beginner → Intermediate" },
      { number: 5, title: "SQL Joins & Aggregations", day: 15,
        description: "Use JOIN, GROUP BY and aggregate functions such as COUNT, SUM and AVG to analyze information across multiple tables.",
        difficulty: "Intermediate" },
      { number: 6, title: "Lookup Functions & Data Wrangling", day: 19,
        description: "Use VLOOKUP or XLOOKUP to combine related datasets and handle data mismatches.",
        difficulty: "Intermediate" },
      { number: 7, title: "Mini Analysis Project", day: 22,
        description: "Complete a small end-to-end analysis involving data cleaning, formulas, Pivot Tables, charts and recommendations.",
        difficulty: "Intermediate" },
      { number: 8, title: "Capstone Project", day: 26,
        description: "Complete a larger project combining spreadsheet analysis and SQL using at least two related tables.",
        difficulty: "Intermediate" }
    ]
  },
  web: {
    name: "Web Development",
    tasks: [
      { number: 1, title: "Build the TechBridge Homepage", day: 1,
        description: "Create the first version of the TechBridge website using HTML and CSS.",
        difficulty: "Beginner" },
      { number: 2, title: "Build the TechBridge Programs Experience", day: 4,
        description: "Create a Programs experience presenting TechBridge's available learning programs.",
        difficulty: "Beginner" },
      { number: 3, title: "Build the Internship Tasks Experience", day: 8,
        description: "Create an interface that presents the TechBridge internship tasks and helps users understand the internship journey.",
        difficulty: "Beginner → Intermediate" },
      { number: 4, title: "Build an Interactive Internship Roadmap", day: 11,
        description: "Use JavaScript to allow visitors to switch between the Data Analytics and Web Development internship tracks.",
        difficulty: "Beginner → Intermediate" },
      { number: 5, title: "Build the Intern Registration Experience", day: 15,
        description: "Create a professional registration and onboarding interface for TechBridge interns.",
        difficulty: "Intermediate" },
      { number: 6, title: "Build the Task Submission System", day: 19,
        description: "Create an interface through which interns can prepare and submit their task work.",
        difficulty: "Intermediate" },
      { number: 7, title: "Build the Intern Dashboard", day: 22,
        description: "Create a dashboard where an intern can view their profile, progress, tasks and submissions.",
        difficulty: "Intermediate" },
      { number: 8, title: "Build the Complete TechBridge Internship Platform", day: 26,
        description: "Combine the different components created during the internship into a complete TechBridge platform.",
        difficulty: "Intermediate" }
    ]
  }
};

// ---------- VARIABLES ----------
let currentTrack = "data";                       // which track is selected
const roadmap = document.getElementById("roadmap");
const tabs = document.querySelectorAll(".track-tab");
const listEl = document.getElementById("roadmap-list");
const panelEl = document.getElementById("roadmap-panel");
const viewingName = document.getElementById("viewing-name");
const viewingMeta = document.getElementById("viewing-meta");
const stripEl = document.getElementById("difficulty-strip");

// ---------- FUNCTIONS ----------

// Turn a difficulty label into a level number (1 easiest -> 3 hardest)
function getLevel(difficulty) {
  if (difficulty === "Beginner") {
    return 1;
  } else if (difficulty === "Beginner → Intermediate") {
    return 2;
  } else {
    return 3;
  }
}

// Build one task card (an <li>) from a task object
function createTaskItem(task, index) {
  const level = getLevel(task.difficulty);
  const item = document.createElement("li");
  item.className = "task lvl-" + level;
  item.id = "rm-task-" + task.number;
  item.style.setProperty("--i", index);          // used for the staggered fade-in

  item.innerHTML =
    '<div class="task-day"><span>Day</span><strong>' + task.day + "</strong></div>" +
    '<article class="task-card">' +
      '<header class="task-head"><p class="task-num">Task ' + task.number + "</p></header>" +
      "<h3>" + task.title + "</h3>" +
      "<p>" + task.description + "</p>" +
      '<div class="task-meta">' +
        '<span class="level-badge lv-' + level + '">' +
          '<span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          task.difficulty +
        "</span>" +
      "</div>" +
    "</article>";
  return item;
}

// Show the difficulty progression as 8 coloured segments
function renderDifficultyStrip(tasks) {
  stripEl.innerHTML = "";
  tasks.forEach(function (task) {
    const seg = document.createElement("span");
    seg.className = "seg sw-" + getLevel(task.difficulty);
    seg.textContent = task.number;
    stripEl.appendChild(seg);
  });
}

// Display the chosen track: update the tabs, heading and all 8 task cards
function showTrack(trackKey) {
  // Conditional logic: ignore anything that isn't a known track
  if (!tracks[trackKey]) {
    return;
  }

  currentTrack = trackKey;
  const track = tracks[trackKey];

  // Theme colour + "Currently viewing" banner
  roadmap.setAttribute("data-track", trackKey);
  viewingName.textContent = track.name.toUpperCase();
  viewingMeta.textContent = track.tasks.length + " tasks · 30-Day Practical Internship";
  panelEl.setAttribute("aria-labelledby", "tab-" + trackKey);

  // Mark the selected tab
  tabs.forEach(function (tab) {
    const isSelected = tab.dataset.track === trackKey;
    tab.setAttribute("aria-selected", isSelected ? "true" : "false");
    tab.setAttribute("tabindex", isSelected ? "0" : "-1");
  });

  // Replace the task cards (no page refresh)
  listEl.innerHTML = "";
  track.tasks.forEach(function (task, index) {
    listEl.appendChild(createTaskItem(task, index));
  });

  renderDifficultyStrip(track.tasks);
}

// ---------- EVENT LISTENERS ----------
tabs.forEach(function (tab) {
  tab.addEventListener("click", function () {
    showTrack(tab.dataset.track);
  });

  // Arrow keys move between the two tabs (keyboard accessibility)
  tab.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const next = currentTrack === "data" ? "web" : "data";
      showTrack(next);
      document.getElementById("tab-" + next).focus();
    }
  });
});

// First view when the page loads
showTrack(currentTrack);
