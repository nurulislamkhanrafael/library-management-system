(function () {
  "use strict";

  var existingSession = LMS.getSession();
  if (existingSession) {
    window.location.href = existingSession.role === "admin" ? "dashboard.html" : "student.html";
    return;
  }

  var currentRole = "admin";
  var roleTabs = document.querySelectorAll(".role-tab");
  var loginForm = document.getElementById("login-form");
  var usernameInput = document.getElementById("username");
  var passwordInput = document.getElementById("password");
  var usernameError = document.getElementById("username-error");
  var passwordError = document.getElementById("password-error");
  var loginError = document.getElementById("login-error");
  var submitBtn = document.getElementById("login-submit-btn");
  var demoHeading = document.getElementById("demo-heading");
  var demoAccounts = document.getElementById("demo-accounts");
  var resetDemoBtn = document.getElementById("reset-demo-btn");

  var DEMO_LIST = {
    admin: [
      { username: "admin", password: "admin123", label: "Library Admin", meta: "admin / admin123" }
    ],
    student: [
      { username: "rafiq", password: "student123", label: "Rafiqul Islam", meta: "1 overdue · 30 BDT fine" },
      { username: "nusrat", password: "student123", label: "Nusrat Jahan", meta: "Unpaid fine · 20 BDT" },
      { username: "tanvir", password: "student123", label: "Tanvir Ahmed", meta: "3/3 books borrowed" },
      { username: "farhana", password: "student123", label: "Farhana Rahman", meta: "Clean record" }
    ]
  };

  function showFormError(msg) {
    if (!msg) {
      loginError.style.display = "none";
      loginError.textContent = "";
      return;
    }
    loginError.textContent = msg;
    loginError.style.display = "block";
  }

  function renderDemoAccounts() {
    var list = DEMO_LIST[currentRole] || [];
    demoHeading.textContent =
      currentRole === "admin"
        ? "Demo Admin Account (Click to fill)"
        : "Demo Student Accounts (Password: student123)";

    demoAccounts.innerHTML = list.map(function (acc) {
      return (
        '<button type="button" class="demo-chip" data-user="' + LMS.escapeHtml(acc.username) + '" data-pass="' + LMS.escapeHtml(acc.password) + '">' +
          '<span><strong>' + LMS.escapeHtml(acc.label) + '</strong> <span class="mono">(' + LMS.escapeHtml(acc.username) + ')</span></span>' +
          '<span class="demo-chip-meta">' + LMS.escapeHtml(acc.meta) + '</span>' +
        '</button>'
      );
    }).join("");

    demoAccounts.querySelectorAll(".demo-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        usernameInput.value = chip.getAttribute("data-user");
        passwordInput.value = chip.getAttribute("data-pass");
        LMS.setFieldError(usernameInput, usernameError, "");
        LMS.setFieldError(passwordInput, passwordError, "");
        showFormError("");
      });
    });
  }

  function setRole(role) {
    currentRole = role;
    roleTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-role") === role;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    submitBtn.textContent = role === "admin" ? "Sign In as Admin" : "Sign In as Student";
    usernameInput.placeholder = role === "admin" ? "e.g. admin" : "e.g. rafiq or rafiq@library.edu";
    showFormError("");
    LMS.setFieldError(usernameInput, usernameError, "");
    LMS.setFieldError(passwordInput, passwordError, "");
    renderDemoAccounts();
  }

  roleTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setRole(tab.getAttribute("data-role"));
    });
  });

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    showFormError("");

    var username = usernameInput.value.trim();
    var password = passwordInput.value;
    var hasError = false;

    if (!username) {
      LMS.setFieldError(usernameInput, usernameError, "Please enter your username or email.");
      hasError = true;
    } else {
      LMS.setFieldError(usernameInput, usernameError, "");
    }

    if (!password) {
      LMS.setFieldError(passwordInput, passwordError, "Please enter your password.");
      hasError = true;
    } else {
      LMS.setFieldError(passwordInput, passwordError, "");
    }

    if (hasError) return;

    var result = LMS.login(username, password, currentRole);
    if (!result.ok) {
      showFormError(result.error);
      return;
    }

    LMS.showToast("Welcome back, " + result.session.name + "!", "success");
    window.location.href = result.session.role === "admin" ? "dashboard.html" : "student.html";
  });

  resetDemoBtn.addEventListener("click", function () {
    LMS.showConfirm({
      title: "Reset Demo Data",
      message: "This will erase all changes you made in localStorage and restore the original sample books, members, and loans.",
      confirmText: "Reset Data",
      variant: "danger"
    }).then(function (confirmed) {
      if (!confirmed) return;
      LMS.resetDemoData();
      usernameInput.value = "";
      passwordInput.value = "";
      showFormError("");
      LMS.showToast("Sample data has been restored.", "success");
    });
  });

  renderDemoAccounts();
})();
