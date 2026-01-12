const API_BASE = "http://127.0.0.1:8000/api";
const token = localStorage.getItem("access");

// === Sessions Page ===
const addSessionBtn = document.getElementById("addSessionBtn");
if (addSessionBtn) {
  const modal = document.getElementById("sessionModal");
  const closeBtn = document.getElementById("cancelSession");
  const form = document.getElementById("sessionForm");
  const list = document.getElementById("sessionList");

  const urlParams = new URLSearchParams(window.location.search);
  const topicId = urlParams.get("topic");
  const topicName = urlParams.get("name");

  if (topicName) {
    document.querySelector(".section-header h1").textContent = topicName + " - Sessions";
  }

  addSessionBtn.onclick = () => (modal.hidden = false);
  closeBtn.onclick = () => (modal.hidden = true);

  async function renderSessions() {
    list.innerHTML = "<p>Loading...</p>";
    try {
      const res = await fetch(`${API_BASE}/sessions/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to load sessions");
      const sessions = await res.json();

      const filtered = sessions.filter(s => s.topic === parseInt(topicId));

      if (!filtered.length) {
        list.innerHTML = "<p>No sessions yet.</p>";
        return;
      }

      list.innerHTML = filtered.map(
        s => `
          <div class="bg-white p-4 shadow rounded">
            <p><b>Date:</b> ${s.date}</p>
            <p>Status: ${s.status}</p>
          </div>
        `
      ).join("");
    } catch (err) {
      console.error(err);
      list.innerHTML = "<p>Error loading sessions.</p>";
    }
  }

  form.onsubmit = async e => {
    e.preventDefault();
    const date = document.getElementById("sessionDate").value;
    if (!date) return;

    try {
      const res = await fetch(`${API_BASE}/sessions/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ topic: topicId, date, status: "pending" })
      });
      if (!res.ok) {
        const err = await res.json();
        alert("Error: " + JSON.stringify(err));
        return;
      }
      form.reset();
      modal.hidden = true;
      renderSessions();
    } catch (err) {
      console.error(err);
    }
  };

  renderSessions();
}
