// Simple water-point board for the P16 project.
// Users can add, edit and remove points. Changes are saved in this browser.

const defaultPoints = [
  {
    id: "A",
    name: "Water Point A",
    location: "Hostel Section A · Floor point",
    status: "working",
    lastCheck: "Demo entry",
    action: "Use if suitable",
    detail: "This prototype entry represents a listed floor water point. Follow the matching hostel signs. Confirm the actual condition before use."
  },
  {
    id: "B",
    name: "Water Point B",
    location: "Hostel Section B · Nearby point",
    status: "check",
    lastCheck: "Not confirmed",
    action: "Verify first",
    detail: "The status for this example point has not been confirmed. Do not assume it is available; check it or choose another listed point."
  },
  {
    id: "C",
    name: "Water Point C",
    location: "Hostel common area",
    status: "off",
    lastCheck: "Demo entry",
    action: "Choose another",
    detail: "This example point is shown as unavailable for the prototype scenario. Choose another listed point."
  }
];

const pointsStorageKey = "p16-refill-water-points";
const reportsStorageKey = "p16-refill-point-reports";

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

let waterPoints = readStorage(pointsStorageKey, defaultPoints);
if (!Array.isArray(waterPoints)) waterPoints = defaultPoints.slice();

function savePoints() {
  try {
    localStorage.setItem(pointsStorageKey, JSON.stringify(waterPoints));
    return true;
  } catch (error) {
    return false;
  }
}

const pointsGrid = document.getElementById("pointsGrid");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const emptyState = document.getElementById("emptyState");

function statusLabel(status) {
  if (status === "working") return "WORKING";
  if (status === "off") return "OUT OF SERVICE";
  return "CHECK NEEDED";
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function updateCounts() {
  document.getElementById("totalCount").textContent = waterPoints.length;
  document.getElementById("workingCount").textContent = waterPoints.filter(point => point.status === "working").length;
  document.getElementById("checkCount").textContent = waterPoints.filter(point => point.status === "check").length;
  document.getElementById("offCount").textContent = waterPoints.filter(point => point.status === "off").length;
}

function updateReportPointOptions() {
  const select = document.getElementById("pointSelect");
  const previousValue = select.value;
  select.innerHTML = "";
  const firstOption = makeElement("option", "", "Choose a water point");
  firstOption.value = "";
  select.appendChild(firstOption);

  waterPoints.forEach(point => {
    const option = makeElement("option", "", `${point.name} — ${point.location}`);
    option.value = point.id;
    select.appendChild(option);
  });

  if (waterPoints.some(point => point.id === previousValue)) select.value = previousValue;
}

function renderPoints() {
  const searchText = searchInput.value.trim().toLowerCase();
  const chosenStatus = statusFilter.value;
  const filtered = waterPoints.filter(point => {
    const searchableText = `${point.name} ${point.location} ${point.detail}`.toLowerCase();
    return searchableText.includes(searchText) && (chosenStatus === "all" || point.status === chosenStatus);
  });

  pointsGrid.innerHTML = "";

  filtered.forEach(point => {
    const card = makeElement("article", "point-card");
    const top = makeElement("div", "point-card-top");
    top.appendChild(makeElement("span", "point-symbol", "⌖"));
    top.appendChild(makeElement("span", `status-pill ${point.status}`, statusLabel(point.status)));
    card.appendChild(top);

    card.appendChild(makeElement("h3", "", point.name));
    card.appendChild(makeElement("p", "point-location", point.location));

    const meta = makeElement("div", "point-meta");
    const check = makeElement("span");
    check.append("Last check: ");
    check.appendChild(makeElement("strong", "", point.lastCheck || "Not added"));
    meta.appendChild(check);
    meta.appendChild(makeElement("span", "", point.action || "No next action"));
    card.appendChild(meta);

    const buttons = makeElement("div", "point-card-buttons");
    const detailButton = makeElement("button", "point-action", "View point details +");
    detailButton.type = "button";
    detailButton.setAttribute("aria-expanded", "false");
    const editButton = makeElement("button", "point-edit", "Edit point");
    editButton.type = "button";
    const deleteButton = makeElement("button", "point-delete", "Remove");
    deleteButton.type = "button";
    buttons.append(detailButton, editButton, deleteButton);
    card.appendChild(buttons);

    const details = makeElement("div", "point-details", point.detail || "No extra details added.");
    card.appendChild(details);

    detailButton.addEventListener("click", () => {
      const open = details.classList.toggle("open");
      detailButton.textContent = open ? "Hide point details −" : "View point details +";
      detailButton.setAttribute("aria-expanded", String(open));
    });
    editButton.addEventListener("click", () => openPointEditor(point.id));
    deleteButton.addEventListener("click", () => removePoint(point.id));

    pointsGrid.appendChild(card);
  });

  emptyState.hidden = filtered.length !== 0;
  updateCounts();
  updateReportPointOptions();
}

searchInput.addEventListener("input", renderPoints);
statusFilter.addEventListener("change", renderPoints);

// Add and edit water point form.
const pointForm = document.getElementById("pointForm");
const pointFormTitle = document.getElementById("pointFormTitle");
const pointFormFeedback = document.getElementById("pointFormFeedback");
const editPointId = document.getElementById("editPointId");

function showPointEditor() {
  pointForm.hidden = false;
  pointForm.scrollIntoView({ behavior: "smooth", block: "center" });
  document.getElementById("newPointName").focus();
}

function resetPointEditor() {
  pointForm.reset();
  editPointId.value = "";
  pointFormTitle.textContent = "Add a water point";
  pointFormFeedback.textContent = "";
  pointForm.hidden = true;
}

function openPointEditor(id) {
  const point = waterPoints.find(item => item.id === id);
  if (!point) return;
  editPointId.value = point.id;
  document.getElementById("newPointName").value = point.name;
  document.getElementById("newPointLocation").value = point.location;
  document.getElementById("newPointStatus").value = point.status;
  document.getElementById("newPointCheck").value = point.lastCheck || "";
  document.getElementById("newPointAction").value = point.action || "";
  document.getElementById("newPointDetail").value = point.detail || "";
  pointFormTitle.textContent = "Edit water point";
  pointFormFeedback.textContent = "Update any details, then save your changes.";
  showPointEditor();
}

function removePoint(id) {
  const point = waterPoints.find(item => item.id === id);
  if (!point) return;
  if (!confirm(`Remove ${point.name} from the board?`)) return;
  waterPoints = waterPoints.filter(item => item.id !== id);
  savePoints();
  renderPoints();
}

document.getElementById("showPointForm").addEventListener("click", () => {
  resetPointEditor();
  showPointEditor();
});
document.getElementById("cancelPointForm").addEventListener("click", resetPointEditor);
document.getElementById("cancelPointForm2").addEventListener("click", resetPointEditor);

pointForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("newPointName").value.trim();
  const location = document.getElementById("newPointLocation").value.trim();
  const status = document.getElementById("newPointStatus").value;
  const lastCheck = document.getElementById("newPointCheck").value.trim() || "Not added";
  const action = document.getElementById("newPointAction").value.trim() || "Verify if needed";
  const detail = document.getElementById("newPointDetail").value.trim() || "No extra details added.";

  if (!name || !location) {
    pointFormFeedback.textContent = "Please enter the point name and location.";
    return;
  }

  if (editPointId.value) {
    const existing = waterPoints.find(point => point.id === editPointId.value);
    if (existing) Object.assign(existing, { name, location, status, lastCheck, action, detail });
  } else {
    const newId = `point-${Date.now()}`;
    waterPoints.push({ id: newId, name, location, status, lastCheck, action, detail });
  }

  if (!savePoints()) {
    pointFormFeedback.textContent = "Could not save changes in this browser.";
    return;
  }

  renderPoints();
  resetPointEditor();
});

// Fault reports are stored in this browser only.
const reportDate = document.getElementById("reportDate");
reportDate.value = new Date().toISOString().slice(0, 10);
const reportForm = document.getElementById("reportForm");
const formFeedback = document.getElementById("formFeedback");
const reportList = document.getElementById("reportList");

function getReports() {
  const reports = readStorage(reportsStorageKey, []);
  return Array.isArray(reports) ? reports : [];
}

function renderReports() {
  const reports = getReports();
  reportList.innerHTML = "";
  if (reports.length === 0) {
    reportList.appendChild(makeElement("p", "no-reports", "No reports submitted yet."));
    return;
  }

  reports.slice().reverse().forEach(report => {
    const item = makeElement("article", "report-item");
    const text = makeElement("div");
    text.appendChild(makeElement("strong", "", `${report.pointName || report.point} · ${report.problem}`));
    text.appendChild(makeElement("p", "", `${report.date}${report.details ? " · " + report.details : ""}`));
    item.appendChild(text);
    item.appendChild(makeElement("time", "", "Saved on this device"));
    reportList.appendChild(item);
  });
}

reportForm.addEventListener("submit", event => {
  event.preventDefault();
  const pointId = document.getElementById("pointSelect").value;
  const point = waterPoints.find(item => item.id === pointId);
  const problem = document.getElementById("problemType").value;
  const date = reportDate.value;
  const details = document.getElementById("reportDetails").value.trim();

  if (!point || !problem || !date) {
    formFeedback.textContent = "Please complete the required fields.";
    return;
  }

  const reports = getReports();
  reports.push({ point: pointId, pointName: point.name, problem, date, details });
  try {
    localStorage.setItem(reportsStorageKey, JSON.stringify(reports));
    formFeedback.textContent = "Report saved in this browser. It has not been sent to hostel staff.";
    reportForm.reset();
    reportDate.value = new Date().toISOString().slice(0, 10);
    renderReports();
  } catch (error) {
    formFeedback.textContent = "This browser could not save the report. Please try again.";
  }
});

document.getElementById("clearReports").addEventListener("click", () => {
  localStorage.removeItem(reportsStorageKey);
  renderReports();
  formFeedback.textContent = "Demo reports cleared from this browser.";
});

// Simple navigation highlight.
const navLinks = document.querySelectorAll(".nav-link");
navLinks.forEach(link => {
  link.addEventListener("click", () => {
    navLinks.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

renderPoints();
renderReports();
