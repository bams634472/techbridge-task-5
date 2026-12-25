/* =========================================================
   TechBridge — Challenge Hub (Task 5)
   Plain JavaScript: filters, search and a details modal.
   ========================================================= */

// ---------- Challenge data (array of objects) ----------
const challenges = [
  {
    id: "sales-analysis",
    name: "Monthly Sales Analysis",
    track: "data",
    difficulty: "Beginner",
    description: "Work with a small sales spreadsheet to find out which products and months perform best.",
    outcome: "A clean spreadsheet with a summary table and two charts showing sales trends.",
    objective: "Analyze a small sales dataset and identify the main trends in products, regions and months.",
    skills: ["Data cleaning", "Formulas", "Pivot Tables", "Basic charts"],
    tools: ["Google Sheets", "Microsoft Excel"],
    produce: [
      "A cleaned copy of the dataset",
      "A Pivot Table summarising sales by month and product",
      "Two charts that show the most important trends",
      "Three short written findings"
    ],
    time: "3–4 hours",
    result: "A simple, tidy analysis that shows which products and months drive the most sales."
  },
  {
    id: "expense-analysis",
    name: "Personal Expense Tracker Analysis",
    track: "data",
    difficulty: "Beginner",
    description: "Organise a list of monthly expenses and discover where the money goes.",
    outcome: "A spreadsheet that groups expenses by category and highlights the biggest spending areas.",
    objective: "Group and summarise expense records so that spending patterns are easy to understand.",
    skills: ["Data entry and formatting", "SUM and SUMIF formulas", "Sorting and filtering"],
    tools: ["Google Sheets", "Microsoft Excel"],
    produce: [
      "A tidy expense table with consistent categories",
      "A summary of total spending per category",
      "A chart of the top spending categories"
    ],
    time: "2–3 hours",
    result: "A clear one-page summary that shows spending by category."
  },
  {
    id: "customer-churn",
    name: "Customer Churn Analysis",
    track: "data",
    difficulty: "Intermediate",
    description: "Study customer records to understand which kinds of customers are most likely to stop using a service.",
    outcome: "A short report with charts that compares customers who stayed with customers who left.",
    objective: "Use SQL and spreadsheets to compare customers who left with customers who stayed, and suggest reasons why.",
    skills: ["SQL queries", "GROUP BY and aggregates", "Data visualization", "Writing insights"],
    tools: ["SQL (any database)", "Google Sheets or Excel"],
    produce: [
      "SQL queries that calculate the churn rate by customer group",
      "Charts comparing the groups",
      "A short list of insights and recommendations"
    ],
    time: "5–6 hours",
    result: "A brief report that explains where churn is highest and what the business could do about it."
  },
  {
    id: "business-dashboard",
    name: "Business Performance Dashboard",
    track: "data",
    difficulty: "Advanced",
    description: "Combine two related tables into one dashboard that tracks how a small business is performing.",
    outcome: "A one-page dashboard with key figures, charts and written recommendations.",
    objective: "Join related datasets, calculate key measures and present them clearly for a non-technical audience.",
    skills: ["SQL joins", "Lookup functions", "Pivot Tables", "Dashboard design", "Business-focused analysis"],
    tools: ["SQL", "Google Sheets or Excel"],
    produce: [
      "A combined dataset built from at least two related tables",
      "A set of key measures such as revenue and growth",
      "A dashboard with several charts",
      "A short summary with recommendations"
    ],
    time: "8–10 hours",
    result: "A finished dashboard that a manager could read in a few minutes."
  },
  {
    id: "landing-page",
    name: "Responsive Landing Page",
    track: "web",
    difficulty: "Beginner",
    description: "Build a one-page website for an imaginary product or event that looks good on any screen.",
    outcome: "A responsive landing page with a header, main message, features and a call-to-action button.",
    objective: "Practise structuring a page with HTML and styling it with CSS so it adapts to phones, tablets and desktops.",
    skills: ["HTML structure", "CSS layout", "Flexbox", "Media queries"],
    tools: ["Code editor (e.g. VS Code)", "Web browser", "Git/GitHub"],
    produce: [
      "A one-page website made of HTML and CSS files",
      "A layout that works on mobile and desktop",
      "The project uploaded to a GitHub repository"
    ],
    time: "3–5 hours",
    result: "A clean, responsive landing page that you can share with a link."
  },
  {
    id: "contact-form",
    name: "Contact Form with Validation",
    track: "web",
    difficulty: "Beginner",
    description: "Create a contact form that checks what the visitor types before it can be sent.",
    outcome: "A styled form that shows helpful messages when a field is empty or incorrect.",
    objective: "Learn how forms work and use JavaScript to check input and give clear feedback.",
    skills: ["HTML forms", "CSS styling", "JavaScript events", "Input validation"],
    tools: ["Code editor", "Web browser"],
    produce: [
      "A form with name, email and message fields",
      "Validation messages for empty or invalid input",
      "A friendly confirmation message after a valid submit"
    ],
    time: "3–4 hours",
    result: "A working form that is easy to use and guides the visitor when something is wrong."
  },
  {
    id: "portfolio-website",
    name: "Personal Portfolio Website",
    track: "web",
    difficulty: "Intermediate",
    description: "Design and build a multi-section portfolio that presents your skills and projects.",
    outcome: "A responsive portfolio with about, projects and contact sections, published online.",
    objective: "Plan, build and publish a small multi-section website that represents you professionally.",
    skills: ["Semantic HTML", "Responsive CSS", "Accessibility basics", "Git/GitHub"],
    tools: ["Code editor", "Git/GitHub", "A free hosting service"],
    produce: [
      "A multi-section portfolio website",
      "At least three project cards",
      "A live link and a GitHub repository"
    ],
    time: "6–8 hours",
    result: "A published portfolio that you can add to your CV."
  },
  {
    id: "product-page",
    name: "Interactive Product Page",
    track: "web",
    difficulty: "Advanced",
    description: "Build a product page where visitors can change options and see the page update instantly.",
    outcome: "A responsive product page with an image gallery, size or colour options and a working basket counter.",
    objective: "Use JavaScript to manage data and update the page in response to what the visitor does.",
    skills: ["DOM manipulation", "Arrays and objects", "Event listeners", "Responsive design"],
    tools: ["Code editor", "Web browser", "Git/GitHub"],
    produce: [
      "A product page with a gallery and option selectors",
      "A basket counter that updates when an item is added",
      "Clean, organised HTML, CSS and JavaScript files"
    ],
    time: "8–10 hours",
    result: "An interactive page that behaves like part of a real online shop."
  }
];

// ---------- Lookup tables ----------
const trackNames = { data: "Data Analytics", web: "Web Development" };

// ---------- State: the current filter choices ----------
const state = { track: "all", difficulty: "all", search: "" };

// ---------- Page elements ----------
const grid = document.getElementById("challenge-grid");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("no-results");
const resetBtn = document.getElementById("reset-filters");
const searchInput = document.getElementById("search");
const modal = document.getElementById("challenge-modal");
let lastTrigger = null;   // the button that opened the modal (to return focus)

// ---------- Helpers ----------
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function meterHtml() {
  return '<span class="meter" aria-hidden="true"><i></i><i></i><i></i></span>';
}

function levelClass(difficulty) {
  return "df-" + difficulty.toLowerCase();
}

// ---------- Filtering ----------
function matchesFilters(challenge) {
  const trackOk = state.track === "all" || challenge.track === state.track;
  const difficultyOk = state.difficulty === "all" || challenge.difficulty === state.difficulty;
  const searchOk = state.search === "" || challenge.name.toLowerCase().includes(state.search);
  return trackOk && difficultyOk && searchOk;
}

function filtersAreActive() {
  return state.track !== "all" || state.difficulty !== "all" || state.search !== "";
}

// ---------- Rendering ----------
function createCard(challenge, index) {
  const card = document.createElement("article");
  card.className = "ch-card track-" + challenge.track;
  card.style.setProperty("--i", index);

  card.innerHTML =
    '<div class="ch-card-top">' +
      '<span class="track-tag">' + trackNames[challenge.track] + "</span>" +
      '<span class="level-badge ' + levelClass(challenge.difficulty) + '">' +
        meterHtml() + challenge.difficulty +
      "</span>" +
    "</div>" +
    "<h3>" + escapeHtml(challenge.name) + "</h3>" +
    "<p>" + escapeHtml(challenge.description) + "</p>" +
    '<div class="ch-outcome"><strong>Expected outcome</strong>' + escapeHtml(challenge.outcome) + "</div>" +
    '<button type="button" class="btn btn-primary btn-sm view-btn" data-id="' + challenge.id + '">' +
      'View Challenge<span class="sr-only">: ' + escapeHtml(challenge.name) + "</span>" +
    "</button>";
  return card;
}

function renderChallenges() {
  const visible = challenges.filter(matchesFilters);

  grid.innerHTML = "";
  visible.forEach(function (challenge, index) {
    grid.appendChild(createCard(challenge, index));
  });

  countEl.textContent = "Showing " + visible.length + " of " + challenges.length +
    (challenges.length === 1 ? " challenge" : " challenges");
  emptyEl.hidden = visible.length !== 0;
  grid.hidden = visible.length === 0;
  resetBtn.hidden = !filtersAreActive();
}

function updateChipStates() {
  document.querySelectorAll(".chip-row").forEach(function (row) {
    const group = row.dataset.group;
    row.querySelectorAll(".ch-chip").forEach(function (chip) {
      chip.setAttribute("aria-pressed", chip.dataset.value === state[group] ? "true" : "false");
    });
  });
}

function resetFilters() {
  state.track = "all";
  state.difficulty = "all";
  state.search = "";
  searchInput.value = "";
  updateChipStates();
  renderChallenges();
}

// ---------- Modal (details without leaving the page) ----------
function fillList(id, items, asTags) {
  const list = document.getElementById(id);
  list.innerHTML = items.map(function (item) {
    return "<li>" + escapeHtml(item) + "</li>";
  }).join("");
}

function openChallenge(id, trigger) {
  const challenge = challenges.find(function (c) { return c.id === id; });
  if (!challenge) { return; }
  lastTrigger = trigger;

  const trackEl = document.getElementById("modal-track");
  trackEl.textContent = trackNames[challenge.track];
  trackEl.className = "track-tag track-" + challenge.track;

  const levelEl = document.getElementById("modal-level");
  levelEl.className = "level-badge " + levelClass(challenge.difficulty);
  levelEl.innerHTML = meterHtml() + challenge.difficulty;

  document.getElementById("modal-title").textContent = challenge.name;
  document.getElementById("modal-desc").textContent = challenge.description;
  document.getElementById("modal-objective").textContent = challenge.objective;
  document.getElementById("modal-time").textContent = challenge.time;
  document.getElementById("modal-result").textContent = challenge.result;
  fillList("modal-skills", challenge.skills);
  fillList("modal-tools", challenge.tools);
  fillList("modal-produce", challenge.produce);

  modal.dataset.track = challenge.track;
  modal.querySelector(".modal-inner").scrollTop = 0;
  modal.showModal();
  document.body.classList.add("modal-open");
}

function closeChallenge() {
  if (modal.open) { modal.close(); }
}

// ---------- Event listeners ----------
// Track + difficulty chips
document.querySelectorAll(".chip-row").forEach(function (row) {
  row.addEventListener("click", function (event) {
    const chip = event.target.closest(".ch-chip");
    if (!chip) { return; }
    state[row.dataset.group] = chip.dataset.value;
    updateChipStates();
    renderChallenges();
  });
});

// Search box
searchInput.addEventListener("input", function () {
  state.search = searchInput.value.trim().toLowerCase();
  renderChallenges();
});

// Reset buttons
resetBtn.addEventListener("click", resetFilters);
document.getElementById("empty-reset").addEventListener("click", resetFilters);

// "View Challenge" buttons (one listener for all cards)
grid.addEventListener("click", function (event) {
  const button = event.target.closest(".view-btn");
  if (button) { openChallenge(button.dataset.id, button); }
});

// Close the modal: buttons, backdrop click, Escape (built in)
document.getElementById("modal-close").addEventListener("click", closeChallenge);
document.getElementById("modal-close-2").addEventListener("click", closeChallenge);
modal.addEventListener("click", function (event) {
  if (event.target === modal) { closeChallenge(); }
});
modal.addEventListener("close", function () {
  document.body.classList.remove("modal-open");
  if (lastTrigger) { lastTrigger.focus(); }
});

// ---------- Start ----------
document.getElementById("stat-total").textContent = challenges.length;
renderChallenges();
