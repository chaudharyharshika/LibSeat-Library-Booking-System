// LibSeat: beginner-friendly library seat and resource booking demo.

const TOTAL_SEATS = 30;
const STORAGE_KEY = "libseat-simple-v2";
const PROFILE_KEY = "libseat-student-profile";
const DEMO_ADMIN_USERNAME = "libseatadmin";
const DEMO_ADMIN_PASSWORD = "admin123";
const SEATS = [];
for (let number = 1; number <= TOTAL_SEATS; number++) {
  SEATS.push("A" + String(number).padStart(2, "0"));
}

const RESOURCES = [
  { id: "Laptop 1", name: "Laptop", quantity: 3 },
  { id: "Headphones 1", name: "Headphones", quantity: 4 },
  { id: "Locker 1", name: "Locker", quantity: 5 }
];
const $ = id => document.getElementById(id);

function getToday() {
  const date = new Date();
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      return {
        seatBookings: saved.seatBookings || [],
        resourceBookings: saved.resourceBookings || [],
        unavailable: saved.unavailable || [],
        notifications: saved.notifications || []
      };
    }
  } catch (error) {
    console.log("Saved demo data could not be read.");
  }
  return { seatBookings: [], resourceBookings: [], unavailable: [], notifications: [] };
}

let data = loadData();
let student = null;
let selectedSeat = null;

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const replacements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return replacements[character];
  });
}

function getMySeatBookings() {
  return data.seatBookings.filter(booking => booking.studentId === student.id);
}

function getMyResourceBookings() {
  return data.resourceBookings.filter(booking => booking.studentId === student.id);
}

function getActiveSeatBookings() {
  return data.seatBookings.filter(booking => booking.status === "active");
}

function addNotification(message) {
  data.notifications.unshift({ id: Date.now(), studentId: student.id, message: message, time: new Date().toLocaleString() });
  data.notifications = data.notifications.slice(0, 30);
}

function isAdmin() {
  return student && student.role === "admin";
}

function updateLoginFields() {
  const adminMode = $("loginType").value === "admin";
  $("studentLoginFields").classList.toggle("hidden", adminMode);
  $("adminLoginFields").classList.toggle("hidden", !adminMode);
  $("loginName").required = !adminMode;
  $("loginId").required = !adminMode;
  $("adminUsername").required = adminMode;
  $("adminPassword").required = adminMode;
  $("loginMessage").textContent = "";
}

function expireBookings() {
  const now = new Date();
  const today = getToday();
  const currentTime = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  let changed = false;

  // A booking expires when its date has passed or its end time has arrived.
  data.seatBookings.forEach(booking => {
    const endTime = booking.slot.split("-")[1];
    if (booking.status === "active" && (booking.date < today || (booking.date === today && endTime <= currentTime))) {
      booking.status = "expired";
      data.notifications.unshift({ id: Date.now() + Math.random(), studentId: booking.studentId, message: "Your seat booking for " + booking.seat + " has expired and the seat is released.", time: new Date().toLocaleString() });
      changed = true;
    }
  });

  data.resourceBookings.forEach(booking => {
    const endTime = booking.slot.split("-")[1];
    if (booking.status === "active" && (booking.date < today || (booking.date === today && endTime <= currentTime))) {
      booking.status = "expired";
      data.notifications.unshift({ id: Date.now() + Math.random(), studentId: booking.studentId, message: "Your " + booking.resource + " reservation has expired.", time: new Date().toLocaleString() });
      changed = true;
    }
  });

  if (changed) saveData();
}

function formatDate(value) {
  return new Date(value + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function formatSlot(value) {
  const parts = value.split("-");
  function formatTime(time) {
    let hour = Number(time.split(":")[0]);
    const minute = time.split(":")[1];
    const suffix = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return hour + ":" + minute + " " + suffix;
  }
  return formatTime(parts[0]) + " – " + formatTime(parts[1]);
}

function showMessage(elementId, message, type) {
  const element = $(elementId);
  element.textContent = message;
  element.className = "message " + (type || "");
}

function isSeatBooked(seat, date, slot) {
  return getActiveSeatBookings().some(booking => booking.seat === seat && booking.date === date && booking.slot === slot);
}

function renderSeatMap() {
  const date = $("bookingDate").value;
  const slot = $("timeSlot").value;
  const map = $("seatMap");
  map.innerHTML = "";

  SEATS.forEach(seat => {
    const booked = isSeatBooked(seat, date, slot);
    const unavailable = data.unavailable.includes(seat);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = seat;
    button.className = "seat";
    button.setAttribute("aria-label", seat + (booked ? " booked" : unavailable ? " unavailable" : " available"));

    if (booked) {
      button.classList.add("booked");
      button.disabled = true;
      button.title = "Already booked for this time slot";
    } else if (unavailable) {
      button.classList.add("unavailable");
      button.disabled = true;
      button.title = "Unavailable for maintenance";
    } else {
      if (selectedSeat === seat) button.classList.add("selected");
      button.addEventListener("click", function () {
        selectedSeat = seat;
        $("selectedSeatLabel").textContent = seat;
        showMessage("bookingMessage", "", "");
        renderSeatMap();
      });
    }
    map.appendChild(button);
  });

  if (selectedSeat && (isSeatBooked(selectedSeat, date, slot) || data.unavailable.includes(selectedSeat))) {
    selectedSeat = null;
    $("selectedSeatLabel").textContent = "None selected";
  }
  updateStatistics();
}

function updateStatistics() {
  const date = $("bookingDate").value;
  const slot = $("timeSlot").value;
  let available = 0;
  SEATS.forEach(seat => {
    if (!data.unavailable.includes(seat) && !isSeatBooked(seat, date, slot)) available++;
  });
  $("totalSeats").textContent = TOTAL_SEATS;
  $("availableSeats").textContent = available;
  $("heroAvailable").textContent = available + " seats available";
  $("myActive").textContent = getMySeatBookings().filter(booking => booking.status === "active").length + getMyResourceBookings().filter(booking => booking.status === "active").length;
  $("adminActive").textContent = getActiveSeatBookings().length;
  $("adminUnavailable").textContent = data.unavailable.length;
}

function renderHistory() {
  const myBookings = getMySeatBookings().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const history = $("historyList");
  if (myBookings.length === 0) {
    history.innerHTML = '<div class="empty-state"><strong>No seat bookings yet</strong>Your seat reservations will appear here.</div>';
  } else {
    history.innerHTML = myBookings.map(booking => {
      const cancelButton = booking.status === "active" ? '<button class="btn btn-cancel" data-cancel-seat="' + booking.id + '">Cancel booking</button>' : "";
      return '<div class="booking-row"><div><strong>' + safeText(booking.seat) + " · " + safeText(formatDate(booking.date)) + '</strong><small>' + safeText(formatSlot(booking.slot)) + '</small></div><div class="row-actions"><span class="status ' + booking.status + '">' + safeText(booking.status) + "</span>" + cancelButton + "</div></div>";
    }).join("");
  }

  const myResources = getMyResourceBookings().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const resourceHistory = $("resourceHistory");
  if (myResources.length === 0) {
    resourceHistory.innerHTML = '<div class="empty-state"><strong>No resource bookings yet</strong>Your resource reservations will appear here.</div>';
  } else {
    resourceHistory.innerHTML = myResources.map(booking => {
      const cancelButton = booking.status === "active" ? '<button class="btn btn-cancel" data-cancel-resource="' + booking.id + '">Cancel booking</button>' : "";
      return '<div class="booking-row"><div><strong>' + safeText(booking.resource) + " · " + safeText(formatDate(booking.date)) + '</strong><small>' + safeText(formatSlot(booking.slot)) + '</small></div><div class="row-actions"><span class="status ' + booking.status + '">' + safeText(booking.status) + "</span>" + cancelButton + "</div></div>";
    }).join("");
  }

  const notices = data.notifications.filter(note => note.studentId === student.id);
  $("notificationList").innerHTML = notices.length ? notices.map(note => '<div class="notification-row"><strong>' + safeText(note.message) + '</strong><small>' + safeText(note.time) + '</small></div>').join("") : '<div class="empty-state">Booking confirmations and expiry messages will appear here.</div>';

  document.querySelectorAll("[data-cancel-seat]").forEach(button => {
    button.addEventListener("click", function () { cancelBooking("seatBookings", button.dataset.cancelSeat); });
  });
  document.querySelectorAll("[data-cancel-resource]").forEach(button => {
    button.addEventListener("click", function () { cancelBooking("resourceBookings", button.dataset.cancelResource); });
  });
}

function cancelBooking(listName, bookingId) {
  const booking = data[listName].find(item => item.id === bookingId && item.studentId === student.id);
  if (booking && booking.status === "active") {
    booking.status = "cancelled";
    addNotification("Your " + (listName === "seatBookings" ? "seat" : "resource") + " booking was cancelled.");
    saveData();
    renderEverything();
  }
}

function getResourceCount(resourceId, date, slot) {
  const resource = RESOURCES.find(item => item.id === resourceId);
  const bookedCount = data.resourceBookings.filter(booking => booking.resourceId === resourceId && booking.date === date && booking.slot === slot && booking.status === "active").length;
  return resource.quantity - bookedCount;
}

function renderResources() {
  const date = $("resourceDate").value;
  const slot = $("resourceSlot").value;
  $("resourceList").innerHTML = RESOURCES.map(resource => {
    const available = getResourceCount(resource.id, date, slot);
    return `<div class="resource-item"><div><strong>${safeText(resource.name)}</strong><small>${available} of ${resource.quantity} available</small></div><span class="status ${available > 0 ? "active" : "expired"}">${available > 0 ? "Available" : "Fully booked"}</span></div>`;
  }).join("");
  $("resourceSelect").innerHTML = RESOURCES.map(resource => '<option value="' + safeText(resource.id) + '">' + safeText(resource.name) + "</option>").join("");
  renderAdminResources();
}

function renderAdmin() {
  // Show booked seats separately from seats marked unavailable for maintenance.
  // A booked seat cannot be changed to maintenance until its booking ends.
  $("adminSeats").innerHTML = SEATS.map(seat => {
    const unavailable = data.unavailable.includes(seat);
    const booked = getActiveSeatBookings().some(booking => booking.seat === seat);
    let seatClass = "";
    let seatStatus = "Available";

    if (booked) {
      seatClass = "booked";
      seatStatus = "Booked";
    } else if (unavailable) {
      seatClass = "off";
      seatStatus = "Unavailable";
    }

    return '<button type="button" class="admin-seat ' + seatClass + '" data-toggle-seat="' + seat + '" ' + (booked ? 'disabled title="This seat has an active reservation"' : '') + '>' + seat + '<br><small>' + seatStatus + "</small></button>";
  }).join("");

  document.querySelectorAll("[data-toggle-seat]").forEach(button => {
    button.addEventListener("click", function () {
      const seat = button.dataset.toggleSeat;
      const hasBooking = getActiveSeatBookings().some(booking => booking.seat === seat);
      if (hasBooking) {
        alert("This seat has an active booking. Cancel or wait for it to expire first.");
        renderAdmin();
        return;
      }
      if (data.unavailable.includes(seat)) {
        data.unavailable = data.unavailable.filter(item => item !== seat);
      } else {
        data.unavailable.push(seat);
      }
      saveData();
      renderEverything();
    });
  });

  const allBookings = data.seatBookings.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  $("adminBookings").innerHTML = allBookings.length ? allBookings.map(booking => '<div class="booking-row"><div><strong>' + safeText(booking.seat) + " · " + safeText(booking.name) + '</strong><small>' + safeText(formatDate(booking.date)) + " · " + safeText(formatSlot(booking.slot)) + '</small></div><span class="status ' + booking.status + '">' + safeText(booking.status) + "</span></div>").join("") : '<div class="empty-state">No seat reservations yet.</div>';
  renderAdminResources();
}

function renderAdminResources() {
  const rows = RESOURCES.map(resource => {
    const active = data.resourceBookings.filter(booking => booking.resourceId === resource.id && booking.status === "active").length;
    return `<div class="resource-item"><div><strong>${safeText(resource.name)}</strong><small>${active} active reservations · ${resource.quantity} total units</small></div><span class="status active">Tracked</span></div>`;
  }).join("");
  if ($("adminResources")) $("adminResources").innerHTML = rows;
}

function renderEverything() {
  expireBookings();
  renderSeatMap();
  renderHistory();
  renderResources();
  renderAdmin();
  updateStatistics();
}

function showView(viewName) {
  if (viewName === "admin" && !isAdmin()) {
    $("loginScreen").classList.remove("hidden");
    $("loginType").value = "admin";
    updateLoginFields();
    showMessage("loginMessage", "Sign in with the administrator account to open Admin.", "error");
    return;
  }
  document.querySelectorAll(".view").forEach(view => view.classList.add("hidden"));
  $(viewName + "View").classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.view === viewName));
  if (viewName === "history") renderHistory();
  if (viewName === "admin") renderAdmin();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startApp() {
  $("loginScreen").classList.add("hidden");
  $("profileName").textContent = student.name;
  $("profileId").textContent = isAdmin() ? "Administrator" : "ID: " + student.id;
  $("avatar").textContent = student.name.charAt(0).toUpperCase();
  $("adminNav").classList.toggle("hidden", !isAdmin());
  $("bookingDate").min = getToday();
  $("bookingDate").value = getToday();
  $("resourceDate").min = getToday();
  $("resourceDate").value = getToday();
  $("todayLabel").textContent = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  renderEverything();
}

$("loginType").addEventListener("change", updateLoginFields);
updateLoginFields();

$("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();
  if ($("loginType").value === "admin") {
    const username = $("adminUsername").value.trim();
    const password = $("adminPassword").value;
    if (username !== DEMO_ADMIN_USERNAME || password !== DEMO_ADMIN_PASSWORD) {
      showMessage("loginMessage", "Incorrect administrator username or password.", "error");
      return;
    }
    student = { name: "Library Administrator", id: "ADMIN", role: "admin" };
    $("loginScreen").classList.add("hidden");
    startApp();
    showView("admin");
    return;
  }
  const name = $("loginName").value.trim();
  const id = $("loginId").value.trim();
  if (!name || !id) {
    showMessage("loginMessage", "Enter both your name and student ID.", "error");
    return;
  }
  student = { name: name, id: id, role: "student" };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(student));
  startApp();
});

$("logoutBtn").addEventListener("click", function () {
  student = null;
  localStorage.removeItem(PROFILE_KEY);
  $("adminNav").classList.add("hidden");
  $("loginScreen").classList.remove("hidden");
  $("loginType").value = "student";
  $("loginName").value = "";
  $("loginId").value = "";
  $("adminUsername").value = "";
  $("adminPassword").value = "";
  updateLoginFields();
});

$("bookBtn").addEventListener("click", function () {
  expireBookings();
  const date = $("bookingDate").value;
  const slot = $("timeSlot").value;
  const now = new Date();
  const currentTime = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

  if (!date || date < getToday()) return showMessage("bookingMessage", "Choose today or a future date.", "error");
  if (!selectedSeat) return showMessage("bookingMessage", "Select an available seat on the map first.", "error");
  if (data.unavailable.includes(selectedSeat)) return showMessage("bookingMessage", "This seat is unavailable. Choose another seat.", "error");
  if (date === getToday() && slot.split("-")[0] <= currentTime) return showMessage("bookingMessage", "This time slot has already started. Choose a later slot.", "error");
  if (isSeatBooked(selectedSeat, date, slot)) return showMessage("bookingMessage", "This seat is already booked for that slot.", "error");

  data.seatBookings.push({ id: "seat-" + Date.now(), seat: selectedSeat, name: student.name, studentId: student.id, date: date, slot: slot, status: "active", createdAt: new Date().toISOString() });
  addNotification("Seat " + selectedSeat + " was booked successfully.");
  const bookedSeat = selectedSeat;
  selectedSeat = null;
  $("selectedSeatLabel").textContent = "None selected";
  saveData();
  showMessage("bookingMessage", bookedSeat + " reserved successfully.", "success");
  renderEverything();
});

$("resourceBookBtn").addEventListener("click", function () {
  expireBookings();
  const resourceId = $("resourceSelect").value;
  const date = $("resourceDate").value;
  const slot = $("resourceSlot").value;
  const resource = RESOURCES.find(item => item.id === resourceId);
  if (!date || date < getToday()) return showMessage("resourceMessage", "Choose today or a future date.", "error");
  if (date === getToday()) {
    const now = new Date();
    const currentTime = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    if (slot.split("-")[0] <= currentTime) return showMessage("resourceMessage", "This time slot has already started.", "error");
  }
  if (getResourceCount(resourceId, date, slot) <= 0) return showMessage("resourceMessage", "This resource is fully booked for that slot.", "error");

  data.resourceBookings.push({ id: "resource-" + Date.now(), resourceId: resourceId, resource: resource.name, name: student.name, studentId: student.id, date: date, slot: slot, status: "active", createdAt: new Date().toISOString() });
  addNotification(resource.name + " was reserved successfully.");
  saveData();
  showMessage("resourceMessage", resource.name + " reserved successfully.", "success");
  renderEverything();
});

$("bookingDate").addEventListener("change", function () {
  selectedSeat = null;
  $("selectedSeatLabel").textContent = "None selected";
  showMessage("bookingMessage", "", "");
  renderSeatMap();
});
$("timeSlot").addEventListener("change", function () {
  selectedSeat = null;
  $("selectedSeatLabel").textContent = "None selected";
  showMessage("bookingMessage", "", "");
  renderSeatMap();
});
["resourceDate", "resourceSlot"].forEach(id => $(id).addEventListener("change", renderResources));

document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", function () { showView(button.dataset.view); }));

$("resetDemo").addEventListener("click", function () {
  if (!isAdmin()) {
    alert("Only the administrator can reset demo data.");
    return;
  }
  if (confirm("Delete all seat bookings, resource bookings and maintenance settings saved in this browser?")) {
    data = { seatBookings: [], resourceBookings: [], unavailable: [], notifications: [] };
    selectedSeat = null;
    saveData();
    $("selectedSeatLabel").textContent = "None selected";
    renderEverything();
    showView("booking");
  }
});

// Restore the demo student profile when the same browser is used again.
try {
  const savedStudent = JSON.parse(localStorage.getItem(PROFILE_KEY));
  if (savedStudent && savedStudent.name && savedStudent.id && savedStudent.role !== "admin") {
    student = { name: savedStudent.name, id: savedStudent.id, role: "student" };
    startApp();
  }
} catch (error) {
  localStorage.removeItem(PROFILE_KEY);
}

// Check expiry every 30 seconds while the page is open.
setInterval(function () {
  if (student) {
    const before = getActiveSeatBookings().length + data.resourceBookings.filter(booking => booking.status === "active").length;
    expireBookings();
    const after = getActiveSeatBookings().length + data.resourceBookings.filter(booking => booking.status === "active").length;
    if (after !== before) renderEverything();
  }
}, 30000);
