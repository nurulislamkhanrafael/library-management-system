(function () {
  "use strict";

  var session = LMS.requireAuth(["admin"]);
  if (!session) return;

  LMS.renderShell({
    session: session,
    activePage: "members",
    title: "Members",
    subtitle: "Manage library members, loan counts, and student accounts"
  });

  var searchInput = document.getElementById("member-search");
  var statusFilter = document.getElementById("member-status-filter");
  var clearBtn = document.getElementById("clear-member-filters");
  var addMemberBtn = document.getElementById("add-member-btn");
  var countLabel = document.getElementById("members-count-label");
  var tableWrap = document.getElementById("members-table-wrap");

  var memberForm = document.getElementById("member-form");
  var modalTitle = document.getElementById("member-modal-title");
  var saveBtn = document.getElementById("member-save-btn");
  var formError = document.getElementById("member-form-error");
  var memberIdInput = document.getElementById("member-id");
  var nameInput = document.getElementById("member-name");
  var emailInput = document.getElementById("member-email");
  var phoneInput = document.getElementById("member-phone");
  var departmentInput = document.getElementById("member-department");
  var usernameInput = document.getElementById("member-username");
  var passwordInput = document.getElementById("member-password");
  var passwordHint = document.getElementById("member-password-hint");

  var errName = document.getElementById("member-name-error");
  var errEmail = document.getElementById("member-email-error");
  var errPhone = document.getElementById("member-phone-error");
  var errDepartment = document.getElementById("member-department-error");

  LMS.wireModalClose("member-modal");

  function clearFormErrors() {
    formError.style.display = "none";
    formError.textContent = "";
    LMS.setFieldError(nameInput, errName, "");
    LMS.setFieldError(emailInput, errEmail, "");
    LMS.setFieldError(phoneInput, errPhone, "");
    LMS.setFieldError(departmentInput, errDepartment, "");
  }

  function showFormError(msg) {
    formError.textContent = msg;
    formError.style.display = "block";
  }

  function openAddModal() {
    clearFormErrors();
    memberIdInput.value = "";
    memberForm.reset();
    modalTitle.textContent = "Add New Member";
    saveBtn.textContent = "Add Member";
    passwordInput.placeholder = "Default: student123";
    passwordHint.innerHTML = "Defaults to <strong>student123</strong> if left blank.";
    LMS.openModal("member-modal");
    nameInput.focus();
  }

  function openEditModal(memberId) {
    var members = LMS.getMembersWithStats();
    var member = members.find(function (m) { return m.id === memberId; });
    if (!member) return;

    clearFormErrors();
    memberIdInput.value = member.id;
    nameInput.value = member.name;
    emailInput.value = member.email;
    phoneInput.value = member.phone;
    departmentInput.value = member.department;
    usernameInput.value = member.username || "";
    passwordInput.value = "";
    passwordInput.placeholder = "Leave blank to keep current";
    passwordHint.textContent = "Leave blank to keep the existing password.";
    modalTitle.textContent = "Edit Member (" + member.memberCode + ")";
    saveBtn.textContent = "Update Member";
    LMS.openModal("member-modal");
    nameInput.focus();
  }

  function handleDeleteMember(memberId) {
    var members = LMS.getMembersWithStats();
    var member = members.find(function (m) { return m.id === memberId; });
    if (!member) return;

    if (member.stats.activeLoans > 0) {
      LMS.showToast(
        "Cannot delete \"" + member.name + "\" because they have " + member.stats.activeLoans + " active loan(s). Return all borrowed books first.",
        "error"
      );
      return;
    }

    LMS.showConfirm({
      title: "Delete Member",
      message: "Are you sure you want to delete \"" + member.name + "\" (" + member.memberCode + ")? Their linked student login will also be removed.",
      confirmText: "Delete Member",
      variant: "danger"
    }).then(function (confirmed) {
      if (!confirmed) return;
      var result = LMS.deleteMember(memberId);
      if (!result.ok) {
        LMS.showToast(result.error, "error");
        return;
      }
      LMS.showToast("Member deleted successfully.", "success");
      renderMembers();
    });
  }

  function handlePayFines(memberId) {
    var members = LMS.getMembersWithStats();
    var member = members.find(function (m) { return m.id === memberId; });
    if (!member) return;

    if (member.stats.unpaidReturnedFine <= 0) {
      LMS.showToast("Return overdue books first in Issue & Return to finalize accruing fines.", "warning");
      return;
    }

    LMS.showConfirm({
      title: "Mark Fines as Paid",
      message: "Mark " + LMS.formatCurrency(member.stats.unpaidReturnedFine) + " in finalized fines for " + member.name + " as paid?",
      confirmText: "Mark Paid",
      variant: "success"
    }).then(function (confirmed) {
      if (!confirmed) return;
      var result = LMS.markAllMemberFinesPaid(memberId);
      if (!result.ok) {
        LMS.showToast(result.error, "error");
        return;
      }
      LMS.showToast("Marked " + LMS.formatCurrency(result.totalPaid) + " as paid for " + member.name + ".", "success");
      renderMembers();
    });
  }

  function getFilteredMembers() {
    var members = LMS.getMembersWithStats();
    var q = searchInput.value.trim().toLowerCase();
    var status = statusFilter.value;

    return members.filter(function (m) {
      if (q) {
        var match =
          m.name.toLowerCase().indexOf(q) !== -1 ||
          m.memberCode.toLowerCase().indexOf(q) !== -1 ||
          m.email.toLowerCase().indexOf(q) !== -1 ||
          m.phone.toLowerCase().indexOf(q) !== -1 ||
          m.department.toLowerCase().indexOf(q) !== -1 ||
          (m.username && m.username.toLowerCase().indexOf(q) !== -1);
        if (!match) return false;
      }

      if (status === "fines" && m.stats.totalUnpaidFine <= 0) return false;
      if (status === "limit" && m.stats.activeLoans < LMS.RULES.MAX_BOOKS_PER_MEMBER) return false;
      if (status === "active" && m.stats.activeLoans <= 0) return false;

      return true;
    });
  }

  function renderMembers() {
    var allMembers = LMS.getMembersWithStats();
    var filtered = getFilteredMembers();
    countLabel.textContent = "Showing " + filtered.length + " of " + allMembers.length + " member(s)";

    if (filtered.length === 0) {
      tableWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.users +
          '<p>No members match your search or filter.</p>' +
        '</div>';
      return;
    }

    tableWrap.innerHTML =
      '<table class="data-table">' +
        '<thead><tr>' +
          '<th>Member</th>' +
          '<th>Contact</th>' +
          '<th>Department</th>' +
          '<th class="text-center">Active Loans</th>' +
          '<th>Unpaid Fines</th>' +
          '<th class="text-right">Actions</th>' +
        '</tr></thead>' +
        '<tbody>' +
          filtered.map(function (m) {
            var s = m.stats;
            var loanBadgeClass = s.activeLoans >= LMS.RULES.MAX_BOOKS_PER_MEMBER ? "badge-warning" : (s.activeLoans > 0 ? "badge-info" : "badge-neutral");

            var fineCell = '<span class="badge badge-success">0 BDT</span>';
            if (s.totalUnpaidFine > 0) {
              var fineNote = "";
              if (s.unpaidAccruingFine > 0 && s.unpaidReturnedFine > 0) {
                fineNote = '<div class="cell-secondary">' + s.unpaidReturnedFine + ' due · ' + s.unpaidAccruingFine + ' accruing</div>';
              } else if (s.unpaidAccruingFine > 0) {
                fineNote = '<div class="cell-secondary">Accruing (overdue loan)</div>';
              }
              fineCell = '<span class="badge badge-danger">' + LMS.formatCurrency(s.totalUnpaidFine) + '</span>' + fineNote;
            }

            var payBtn = s.unpaidReturnedFine > 0
              ? '<button type="button" class="btn btn-ghost-success btn-sm" data-pay="' + LMS.escapeHtml(m.id) + '">' + LMS.ICONS.wallet + '<span>Pay Fine</span></button>'
              : '';

            return (
              '<tr>' +
                '<td>' +
                  '<div class="cell-primary">' + LMS.escapeHtml(m.name) + '</div>' +
                  '<div class="cell-secondary mono">' + LMS.escapeHtml(m.memberCode) + (m.username ? ' · @' + LMS.escapeHtml(m.username) : '') + '</div>' +
                '</td>' +
                '<td>' +
                  '<div>' + LMS.escapeHtml(m.email) + '</div>' +
                  '<div class="cell-secondary">' + LMS.escapeHtml(m.phone) + '</div>' +
                '</td>' +
                '<td>' + LMS.escapeHtml(m.department) + '</td>' +
                '<td class="text-center"><span class="badge ' + loanBadgeClass + '">' + s.activeLoans + ' / ' + LMS.RULES.MAX_BOOKS_PER_MEMBER + '</span></td>' +
                '<td>' + fineCell + '</td>' +
                '<td class="text-right">' +
                  '<div class="action-group">' +
                    payBtn +
                    '<button type="button" class="btn btn-secondary btn-sm" data-edit="' + LMS.escapeHtml(m.id) + '">' + LMS.ICONS.edit + '<span>Edit</span></button>' +
                    '<button type="button" class="btn btn-ghost-danger btn-sm" data-delete="' + LMS.escapeHtml(m.id) + '">' + LMS.ICONS.trash + '<span>Delete</span></button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
        '</tbody>' +
      '</table>';

    tableWrap.querySelectorAll("[data-pay]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handlePayFines(btn.getAttribute("data-pay"));
      });
    });

    tableWrap.querySelectorAll("[data-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openEditModal(btn.getAttribute("data-edit"));
      });
    });

    tableWrap.querySelectorAll("[data-delete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleDeleteMember(btn.getAttribute("data-delete"));
      });
    });
  }

  memberForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors();

    var id = memberIdInput.value;
    var data = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      department: departmentInput.value.trim(),
      username: usernameInput.value.trim(),
      password: passwordInput.value.trim()
    };

    var valid = true;
    if (!data.name) {
      LMS.setFieldError(nameInput, errName, "Full name is required.");
      valid = false;
    }
    if (!data.email) {
      LMS.setFieldError(emailInput, errEmail, "Email address is required.");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      LMS.setFieldError(emailInput, errEmail, "Enter a valid email address.");
      valid = false;
    }
    if (!data.phone) {
      LMS.setFieldError(phoneInput, errPhone, "Phone number is required.");
      valid = false;
    }
    if (!data.department) {
      LMS.setFieldError(departmentInput, errDepartment, "Department is required.");
      valid = false;
    }

    if (!valid) return;

    var result = id ? LMS.updateMember(id, data) : LMS.addMember(data);
    if (!result.ok) {
      showFormError(result.error);
      return;
    }

    LMS.closeModal("member-modal");
    if (id) {
      LMS.showToast("Member updated successfully.", "success");
    } else {
      LMS.showToast("Member added! Student login: " + result.username + " / " + result.password, "success");
    }
    renderMembers();
  });

  addMemberBtn.addEventListener("click", openAddModal);
  searchInput.addEventListener("input", renderMembers);
  statusFilter.addEventListener("change", renderMembers);
  clearBtn.addEventListener("click", function () {
    searchInput.value = "";
    statusFilter.value = "";
    renderMembers();
  });

  renderMembers();
})();
