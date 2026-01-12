const API_BASE = "http://127.0.0.1:8000/api";
const token = localStorage.getItem("access");

// Redirect if not logged in
if (!token) {
  alert("Please log in first");
  window.location.href = "login.html";
}

// === Fetch user info ===
async function fetchUser() {
  const res = await fetch(`${API_BASE}/me/`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) return null;
  return await res.json();
}

// === Fetch subjects ===
async function fetchSubjects() {
  const res = await fetch(`${API_BASE}/subjects/`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.ok ? await res.json() : [];
}

// === Fetch plans (sessions) ===
async function fetchPlans() {
  const res = await fetch(`${API_BASE}/plans/`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.ok ? await res.json() : [];
}

// === Render Dashboard ===
async function renderDashboard() {
  const user = await fetchUser();
  if (user) {
    // Try multiple possibilities from backend response
    let displayName =
      user.fullname ||
      user.first_name ||
      user.username ||
      user.email ||
      "User";

    // Only take the first word if it's a full name
    const firstName = displayName.split(" ")[0];

    document.querySelector(".section-header h1").textContent =
      `Welcome back, ${firstName} 👋`;
  }

  const subjects = await fetchSubjects();
  const plans = await fetchPlans();

  // Total subjects
  document.getElementById("totalSubjects").textContent = subjects.length;

  // Today’s sessions
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = plans.filter(s => s.date === today).length;
  document.getElementById("todaySessions").textContent = `${todayCount} planned`;

  // Streak (days with at least one completed session)
  const completedDates = [
    ...new Set(plans.filter(s => s.completed).map(s => s.date))
  ];
  document.getElementById("streak").textContent = `${completedDates.length} days`;

  // === Analytics (donut chart) ===
  renderDonut(plans);
}

// === Donut chart with pink gradient ===
function renderDonut(plans) {
  const donutBox = document.getElementById("chart-donut");

  if (!plans.length) {
    donutBox.innerHTML = "<p class='text-muted'>No data</p>";
    return;
  }

  const done = plans.filter(s => s.completed).length;
  const total = plans.length;
  const percent = Math.round((done / total) * 100);

  // Circumference for radius=60
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  donutBox.innerHTML = `
    <svg width="160" height="160" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="pinkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ff9a9e"/>
          <stop offset="100%" stop-color="#fad0c4"/>
        </linearGradient>
      </defs>

      <!-- Background circle -->
      <circle r="${radius}" cx="80" cy="80" fill="transparent"
        stroke="#eee" stroke-width="16"/>

      <!-- Progress circle with pink gradient -->
      <circle r="${radius}" cx="80" cy="80" fill="transparent"
        stroke="url(#pinkGradient)" stroke-width="16"
        stroke-dasharray="${(percent / 100) * circumference}, ${circumference}"
        stroke-linecap="round"
        transform="rotate(-90 80 80)"/>

      <!-- Percent text -->
      <text x="80" y="85" text-anchor="middle" font-size="18" font-weight="600">${percent}%</text>
    </svg>
    <p class="text-muted">${done}/${total} sessions completed</p>
  `;
}


// === Init ===
renderDashboard();




