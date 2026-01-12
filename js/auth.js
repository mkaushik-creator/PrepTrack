const API_BASE = "http://127.0.0.1:8000/api";

/* ------------------- Utility Functions ------------------- */
function isEmail(val) {
  return /^\S+@\S+\.\S+$/.test(val);
}

function setError(inputEl, message) {
  const id = inputEl.id;
  let err = document.getElementById(id + "-err");
  if (!err) {
    err = document.createElement("div");
    err.id = id + "-err";
    err.className = "error-msg";
    inputEl.parentNode.appendChild(err);
  }
  err.textContent = message;
  inputEl.setAttribute("aria-invalid", "true");
  inputEl.setAttribute("aria-describedby", err.id);
}

function clearError(inputEl) {
  const id = inputEl.id;
  const err = document.getElementById(id + "-err");
  if (err) err.remove();
  inputEl.removeAttribute("aria-invalid");
  inputEl.removeAttribute("aria-describedby");
}

/* ------------------- Validation ------------------- */
function validateLogin(form) {
  let ok = true;
  const email = form.querySelector("#email");
  const pass = form.querySelector("#password");
  clearError(email); 
  clearError(pass);

  if (!email.value.trim() || !isEmail(email.value.trim())) {
    setError(email, "Please enter a valid email address");
    ok = false;
  }
  if (!pass.value || pass.value.length < 6) {
    setError(pass, "Password must be at least 6 characters");
    ok = false;
  }
  return ok;
}

function validateSignup(form) {
  let ok = true;
  const name = form.querySelector("#fullname");
  const email = form.querySelector("#email");
  const pass = form.querySelector("#password");
  const pass2 = form.querySelector("#confirm_password");
  clearError(name); 
  clearError(email); 
  clearError(pass); 
  clearError(pass2);

  if (!name.value.trim()) {
    setError(name, "Please enter your full name");
    ok = false;
  }
  if (!isEmail(email.value.trim())) {
    setError(email, "Please enter a valid email address");
    ok = false;
  }
  if (!pass.value || pass.value.length < 6) {
    setError(pass, "Password must be at least 6 characters");
    ok = false;
  }
  if (pass.value !== pass2.value) {
    setError(pass2, "Passwords do not match");
    ok = false;
  }
  return ok;
}

/* ------------------- Event Listeners ------------------- */
document.addEventListener("DOMContentLoaded", function() {
  /* --- Login --- */
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async function(e) {
      e.preventDefault();
      if (!validateLogin(loginForm)) return;

      try {
        const res = await fetch(`${API_BASE}/token/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: loginForm.email.value,  // backend uses email as username
            password: loginForm.password.value
          })
        });

        const data = await res.json();
        if (!res.ok) {
          alert("Login failed: " + (data.detail || JSON.stringify(data)));
          return;
        }

        // Save tokens in localStorage
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);

        // Redirect to dashboard
        window.location.href = "dashboard.html";
      } catch (err) {
        console.error("Login error:", err);
        alert("Error logging in.");
      }
    });
  }

  /* --- Signup --- */
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", async function(e) {
      e.preventDefault();
      if (!validateSignup(signupForm)) return;

      try {
        const res = await fetch(`${API_BASE}/signup/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullname: signupForm.fullname.value,  // backend expects fullname
            email: signupForm.email.value,
            password: signupForm.password.value
          })
        });

        const data = await res.json();
        if (!res.ok) {
          alert("Signup failed: " + JSON.stringify(data));
          return;
        }

        alert("Signup successful! Please log in.");
        window.location.href = "login.html";
      } catch (err) {
        console.error("Signup error:", err);
        alert("Error signing up.");
      }
    });
  }
});






