// ==========================
// app.js — unified frontend helpers
// ==========================
document.addEventListener('DOMContentLoaded', function(){

  /* --------------------------
     Mobile nav toggle
     -------------------------- */
  (function(){
    var navToggle = document.getElementById('nav-toggle');
    var topNav = document.getElementById('top-nav');
    if(navToggle && topNav){
      navToggle.addEventListener('click', function(){
        topNav.classList.toggle('open');
      });
    }
  })();

  /* --------------------------
     Add subject form (UI-only)
     -------------------------- */
  (function(){
    var addBtn = document.getElementById('add-subject');
    var subjectInput = document.getElementById('subjectName');
    var subjectsList = document.getElementById('subjects-list');
    if(addBtn && subjectInput && subjectsList){
      addBtn.addEventListener('click', function(e){
        e.preventDefault();
        var val = subjectInput.value && subjectInput.value.trim();
        if(!val) return alert('Please enter a subject name');
        var li = document.createElement('li');
        li.textContent = val;
        subjectsList.appendChild(li);
        subjectInput.value = '';
      });
    }
  })();

  /* --------------------------
     Mock plan generator (UI-only)
     -------------------------- */
  (function(){
    var genBtn = document.getElementById('gen-plan');
    if(genBtn){
      genBtn.addEventListener('click', function(){
        var examDate = document.getElementById('examDate').value;
        var hours = document.getElementById('dailyHours').value || 1;
        var result = document.getElementById('plan-result');
        if(!examDate){
          result.textContent = 'Please pick an exam date to generate a mock plan.';
          return;
        }
        var d = new Date(examDate);
        var now = new Date();
        var days = Math.ceil((d - now) / (1000*60*60*24));
        if(days <= 0){
          result.textContent = 'Exam date must be in the future.';
          return;
        }
        result.innerHTML =
          '<strong>Mock plan:</strong> ' + days + ' days until exam. Study ' +
          hours + ' hour(s) daily across your subjects.';
      });
    }
  })();

  /* ==========================
     Calendar session completion & persistence
     ========================== */
  (function(){
    // progress UI
    const progressFill = document.getElementById("progress-fill");
    const progressText = document.getElementById("progress-text");

    // persistence helpers
    function getCompleted() {
      try { return JSON.parse(localStorage.getItem("completedSessions")) || {}; }
      catch(e){ return {}; }
    }
    function saveCompleted(data) {
      try { localStorage.setItem("completedSessions", JSON.stringify(data)); }
      catch(e){}
    }

    // attach handlers to sessions (works if DOM already has sessions)
    function attachSessionHandlers() {
      document.querySelectorAll(".calendar-session").forEach(el => {
        // avoid adding duplicate handlers
        if (el.dataset.handlerAttached) return;
        el.addEventListener("click", () => {
          el.classList.toggle("completed");

          // small pop animation
          el.style.transition = "transform 0.2s ease, background 0.2s ease";
          el.style.transform = "scale(1.05)";
          setTimeout(() => {
            el.style.transform = el.classList.contains("completed") ? "scale(0.98)" : "scale(1)";
          }, 150);

          const key = el.dataset.key;
          const completed = getCompleted();
          if (el.classList.contains("completed")) completed[key] = true;
          else delete completed[key];
          saveCompleted(completed);
          updateProgress();
          renderAnalytics(); // update analytics when sessions change
        });
        el.dataset.handlerAttached = "true";
      });
    }

    function updateProgress() {
      const sessions = document.querySelectorAll(".calendar-session");
      const completedSessions = document.querySelectorAll(".calendar-session.completed");
      const total = sessions.length;
      const completed = completedSessions.length;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      if(progressFill) progressFill.style.width = percent + "%";
      if(progressText) progressText.textContent =
        `${completed}/${total} sessions complete (${percent}%)`;
      // animate fill (CSS handles transition)
      renderAnalytics(); // keep analytics in sync
    }

    // expose to global (other inline scripts may call this)
    window.attachSessionHandlers = attachSessionHandlers;
    window.updateProgress = updateProgress;

    // init
    attachSessionHandlers();
    updateProgress();
  })();


  /* ==========================
     Analytics rendering (charts)
     ========================== */
  function renderAnalytics(){
    // charts know about plan (array of sessions) and completedSessions
    const plan = (function(){ try{ return JSON.parse(localStorage.getItem('plan')) || []; } catch(e){ return []; } })();
    const completed = (function(){ try{ return JSON.parse(localStorage.getItem('completedSessions')) || {}; } catch(e){ return {}; } })();
    const subjects = (function(){ try{ return JSON.parse(localStorage.getItem('subjects')) || []; } catch(e){ return []; } })();

    // container nodes
    const barsContainer = document.getElementById('chart-bars');
    const donutContainer = document.getElementById('chart-donut');
    if(!barsContainer && !donutContainer) return; // nothing to do

    // compute hours per subject
    const hoursMap = {}; // key -> {name, hours}
    plan.forEach(sess => {
      const subj = subjects.find(s => s.id === sess.subjectId);
      const name = subj ? subj.name : (sess.subject || 'Misc');
      hoursMap[name] = hoursMap[name] || 0;
      hoursMap[name] += Number(sess.hours || 0);
    });

    const items = Object.keys(hoursMap).map(k => ({name:k, hours: hoursMap[k]}));
    // fallback message if no data
    if(barsContainer){
      if(items.length === 0){
        barsContainer.innerHTML = '<div class="text-muted">No plan data to show. Generate a plan first.</div>';
      } else {
        // create bar chart HTML (CSS bars)
        const max = Math.max(...items.map(i => i.hours), 1);
        barsContainer.innerHTML = items.map(it => {
          const pct = Math.round((it.hours / max) * 100);
          return `<div class="bar-item" title="${it.hours} hrs">
                    <div class="bar" aria-hidden="true">
                      <div class="bar-fill" style="height:${pct}%"></div>
                    </div>
                    <div class="bar-label">${escapeHtml(it.name)}</div>
                  </div>`;
        }).join('');
      }
    }

    // donut progress: count sessions & completed
    const totalSessions = plan.length;
    const completedCount = Object.keys(completed).length;
    const percent = totalSessions ? Math.round((completedCount/totalSessions)*100) : 0;

    if(donutContainer){
      // svg donut
      const size = 100;
      const r = 40;
      const c = 2 * Math.PI * r;
      const offset = Math.round(c * (1 - (percent/100)));
      donutContainer.innerHTML = `
        <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${percent}% complete">
          <defs>
            <linearGradient id="g1" x1="0" x2="1">
              <stop offset="0" stop-color="${getCssVar('--primary')}" />
              <stop offset="1" stop-color="${getCssVar('--accent')}" />
            </linearGradient>
          </defs>
          <g transform="translate(${size/2}, ${size/2})">
            <circle r="${r}" cx="0" cy="0" fill="none" stroke="#eee" stroke-width="14"></circle>
            <circle r="${r}" cx="0" cy="0" fill="none" stroke="url(#g1)" stroke-width="14"
              stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"></circle>
          </g>
        </svg>
        <div class="donut-center">
          <div class="donut-percent">${percent}%</div>
          <div class="donut-note">${completedCount}/${totalSessions} done</div>
        </div>
      `;
    }

    // small escape: allow inline html escaping
    function escapeHtml(str){ return String(str || '').replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]); }); }
    function getCssVar(name){
      return getComputedStyle(document.documentElement).getPropertyValue(name) || '#6366F1';
    }
  }

  // expose renderAnalytics globally and call once
  window.renderAnalytics = renderAnalytics;
  renderAnalytics();

  // ensure analytics updates when the window regains focus (in case user modified plan elsewhere)
  window.addEventListener('focus', function(){ renderAnalytics(); });

}); // DOMContentLoaded end



