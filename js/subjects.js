const API_BASE = "http://127.0.0.1:8000/api";
const token = localStorage.getItem("access");

function openModal(modal){ modal.hidden = false; }
function closeModal(modal){ modal.hidden = true; }

// === SUBJECTS PAGE ===
const addSubjectBtn = document.getElementById("addSubjectBtn");
if (addSubjectBtn) {
  const modal = document.getElementById("subjectModal");
  const closeBtn = document.getElementById("closeSubjectModal");
  const cancelBtn = document.getElementById("cancelSubject");
  const form = document.getElementById("subjectForm");
  const list = document.getElementById("subjectList");

  addSubjectBtn.onclick = () => openModal(modal);
  closeBtn.onclick = () => closeModal(modal);
  cancelBtn.onclick = () => closeModal(modal);

  async function renderSubjects() {
    list.innerHTML = "<p>Loading...</p>";
    try {
      const res = await fetch(`${API_BASE}/subjects/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to load subjects");
      const subjects = await res.json();

      if (!subjects.length) {
        list.innerHTML = "<p>No subjects yet.</p>";
        return;
      }

      list.innerHTML = subjects.map(
        s => `
          <div class="card">
            <h3 style="font-weight:600">${s.name}</h3>
            <p class="text-muted">${s.topic_count || 0} topics</p>
            <a href="topics.html?subject=${s.id}&name=${encodeURIComponent(s.name)}"
               class="btn btn-ghost" style="margin-top:0.5rem;font-size:0.9rem">
               <i class="fa fa-arrow-right"></i> Open</a>
          </div>
        `
      ).join("");
    } catch (err) {
      console.error(err);
      list.innerHTML = "<p>Error loading subjects.</p>";
    }
  }

  form.onsubmit = async e => {
    e.preventDefault();
    const name = document.getElementById("subjectName").value.trim();
    if (!name) return;
    try {
      const res = await fetch(`${API_BASE}/subjects/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });
      if (!res.ok) {
        const err = await res.json();
        alert("Error: " + JSON.stringify(err));
        return;
      }
      form.reset();
      closeModal(modal);
      renderSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  renderSubjects();
}

// === TOPICS PAGE ===
const addTopicBtn = document.getElementById("addTopicBtn");
if (addTopicBtn) {
  const modal = document.getElementById("topicModal");
  const closeBtn = document.getElementById("closeTopicModal");
  const cancelBtn = document.getElementById("cancelTopic");
  const form = document.getElementById("topicForm");
  const list = document.getElementById("topicList");

  // get subject info from URL
  const urlParams = new URLSearchParams(window.location.search);
  const subjectId = urlParams.get("subject");
  const subjectName = urlParams.get("name");

  if (subjectName) {
    document.querySelector(".section-header h1").textContent = subjectName;
  }

  addTopicBtn.onclick = () => openModal(modal);
  closeBtn.onclick = () => closeModal(modal);
  cancelBtn.onclick = () => closeModal(modal);

  async function renderTopics() {
    list.innerHTML = "<p>Loading...</p>";
    try {
      const res = await fetch(`${API_BASE}/subjects/${subjectId}/topics/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to load topics");
      const topics = await res.json();

      if (!topics.length) {
        list.innerHTML = "<p>No topics yet.</p>";
        return;
      }

      list.innerHTML = topics.map(
        t => `
          <div class="card">
            <h3 style="font-weight:600">${t.title}</h3>
            <p class="text-muted">Difficulty: ${t.difficulty}</p>
          </div>
        `
      ).join("");
    } catch (err) {
      console.error(err);
      list.innerHTML = "<p>Error loading topics.</p>";
    }
  }

  form.onsubmit = async e => {
    e.preventDefault();
    const name = document.getElementById("topicName").value.trim();
    const diff = document.getElementById("difficulty").value;
    if (!name) return;

    try {
      const res = await fetch(`${API_BASE}/subjects/${subjectId}/topics/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: name, difficulty: diff })
      });
      if (!res.ok) {
        const err = await res.json();
        alert("Error: " + JSON.stringify(err));
        return;
      }
      form.reset();
      closeModal(modal);
      renderTopics();
    } catch (err) {
      console.error(err);
    }
  };

  renderTopics();
}

