(function () {
  "use strict";

  var session = LMS.requireAuth(["admin"]);
  if (!session) return;

  LMS.renderShell({
    session: session,
    activePage: "issue-return",
    title: "Issue & Return",
    subtitle: "Issue books, process returns, calculate late fines, and mark fines paid"
  });

  var issueForm = document.getElementById("issue-form");
  var issueError = document.getElementById("issue-error");
  var memberSelect = document.getElementById("issue-member");
  var bookSelect = document.getElementById("issue-book");
  var issueDateInput = document.getElementById("issue-date");
  var dueDateInput = document.getElementById("issue-due-date");
  var memberEligibility = document.getElementById("member-eligibility");

  var errMember = document.getElementById("issue-member-error");
  var errBook = document.getElementById("issue-book-error");
  var errIssueDate = document.getElementById("issue-date-error");

  var filterTabs = document.querySelectorAll("#loan-filter-tabs .tab-btn");
  var loanSearch = document.getElementById("loan-search");
  var loansCountLabel = document.getElementById("loans-count-label");
  var loansTableWrap = document.getElementById("loans-table-wrap");

  var returnForm = document.getElementById("return-form");
  var returnLoanIdInput = document.getElementById("return-loan-id");
  var returnLoanDetails = document.getElementById("return-loan-details");
  var returnDateInput = document.getElementById("return-date");
  var returnDateError = document.getElementById("return-date-error");
  var returnFinePreview = document.getElementById("return-fine-preview");
  var returnPayNowRow = document.getElementById("return-pay-now-row");
  var returnPayNowCheckbox = document.getElementById("return-pay-now");

  var currentFilter = "all";
  var activeReturnLoan = null;

  LMS.wireModalClose("return-modal");

  function showIssueError(msg) {
    if (!msg) {
      issueError.style.display = "none";
      issueError.textContent = "";
      return;
    }
    issueError.textContent = msg;
    issueError.style.display = "block";
  }

  function updateDueDatePreview() {
    var val = issueDateInput.value;
    if (LMS.isValidDateStr(val)) {
      dueDateInput.value = LMS.addDays(val, LMS.RULES.LOAN_PERIOD_DAYS);
    } else {
      dueDateInput.value = "";
    }
  }

  function populateDropdowns() {
    var selectedMember = memberSelect.value;
    var selectedBook = bookSelect.value;

    var members = LMS.getMembersWithStats();
    memberSelect.innerHTML = '<option value="">Select a member...</option>' +
      members.map(function (m) {
        var tags = [m.stats.activeLoans + "/" + LMS.RULES.MAX_BOOKS_PER_MEMBER + " loans"];
        if (m.stats.totalUnpaidFine > 0) tags.push("Fine: " + m.stats.totalUnpaidFine + " BDT");
        return (
          '<option value="' + LMS.escapeHtml(m.id) + '">' +
            LMS.escapeHtml(m.name + " (" + m.memberCode + ") — " + tags.join(", ")) +
          '</option>'
        );
      }).join("");

    if (selectedMember && members.some(function (m) { return m.id === selectedMember; })) {
      memberSelect.value = selectedMember;
    }

    var books = LMS.getBooksWithAvailability();
    bookSelect.innerHTML = '<option value="">Select a book...</option>' +
      books.map(function (b) {
        var availLabel = b.availableCopies > 0
          ? b.availableCopies + " avail."
          : "Out of stock";
        return (
          '<option value="' + LMS.escapeHtml(b.id) + '">' +
            LMS.escapeHtml(b.title + " — " + b.author + " [" + availLabel + "]") +
          '</option>'
        );
      }).join("");

    if (selectedBook && books.some(function (b) { return b.id === selectedBook; })) {
      bookSelect.value = selectedBook;
    }

    updateMemberEligibility();
  }

  function updateMemberEligibility() {
    var memberId = memberSelect.value;
    if (!memberId) {
      memberEligibility.style.display = "none";
      return;
    }

    var member = LMS.getMemberById(memberId);
    if (!member) {
      memberEligibility.style.display = "none";
      return;
    }

    var s = LMS.getMemberSummary(memberId);
    var issues = [];
    if (s.totalUnpaidFine > 0) {
      issues.push("Unpaid fine of " + LMS.formatCurrency(s.totalUnpaidFine) + " (must be cleared before borrowing).");
    }
    if (s.activeLoans >= LMS.RULES.MAX_BOOKS_PER_MEMBER) {
      issues.push("Borrow limit reached (" + s.activeLoans + "/" + LMS.RULES.MAX_BOOKS_PER_MEMBER + " active books).");
    }

    memberEligibility.style.display = "block";
    if (issues.length > 0) {
      memberEligibility.className = "alert-box danger";
      memberEligibility.innerHTML = "<strong>Cannot borrow right now:</strong> " + LMS.escapeHtml(issues.join(" "));
    } else {
      var remaining = LMS.RULES.MAX_BOOKS_PER_MEMBER - s.activeLoans;
      memberEligibility.className = "alert-box success";
      memberEligibility.innerHTML =
        "<strong>Eligible to borrow.</strong> " +
        LMS.escapeHtml(s.activeLoans + "/" + LMS.RULES.MAX_BOOKS_PER_MEMBER + " active · can borrow " + remaining + " more book(s).");
    }
  }

  function getFilteredLoans() {
    var loans = LMS.getEnrichedLoans();
    var q = loanSearch.value.trim().toLowerCase();

    return loans.filter(function (loan) {
      var m = loan.metrics;
      if (currentFilter === "active" && m.isReturned) return false;
      if (currentFilter === "overdue" && !m.isOverdue) return false;
      if (currentFilter === "returned" && !m.isReturned) return false;
      if (currentFilter === "unpaid" && !m.isUnpaidFine) return false;

      if (q) {
        var match =
          loan.bookTitle.toLowerCase().indexOf(q) !== -1 ||
          loan.bookIsbn.toLowerCase().indexOf(q) !== -1 ||
          loan.memberName.toLowerCase().indexOf(q) !== -1 ||
          loan.memberCode.toLowerCase().indexOf(q) !== -1;
        if (!match) return false;
      }
      return true;
    });
  }

  function renderLoans() {
    var allLoans = LMS.getEnrichedLoans();
    var filtered = getFilteredLoans();
    loansCountLabel.textContent = "Showing " + filtered.length + " of " + allLoans.length + " record(s)";

    if (filtered.length === 0) {
      loansTableWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.inbox +
          '<p>No loan records match the selected filter.</p>' +
        '</div>';
      return;
    }

    loansTableWrap.innerHTML =
      '<table class="data-table">' +
        '<thead><tr>' +
          '<th>Book &amp; Member</th>' +
          '<th>Dates</th>' +
          '<th>Status</th>' +
          '<th>Fine</th>' +
          '<th class="text-right">Action</th>' +
        '</tr></thead>' +
        '<tbody>' +
          filtered.map(function (loan) {
            var m = loan.metrics;
            var statusBadge = "";
            if (m.status === "returned") {
              statusBadge = '<span class="badge badge-success">Returned</span>';
            } else if (m.status === "overdue") {
              statusBadge = '<span class="badge badge-danger">Overdue (' + m.daysLate + 'd)</span>';
            } else {
              statusBadge = '<span class="badge badge-info">Active</span>';
            }

            var fineHtml = '<span class="badge badge-neutral">0 BDT</span>';
            if (m.fineAmount > 0) {
              if (loan.finePaid) {
                fineHtml = '<span class="badge badge-success">' + LMS.formatCurrency(m.fineAmount) + ' · Paid</span>';
              } else if (m.isReturned) {
                fineHtml = '<span class="badge badge-danger">' + LMS.formatCurrency(m.fineAmount) + ' · Unpaid</span>';
              } else {
                fineHtml = '<span class="badge badge-warning">' + LMS.formatCurrency(m.fineAmount) + ' · Accruing</span>';
              }
            }

            var actionHtml = "";
            if (!m.isReturned) {
              actionHtml = '<button type="button" class="btn btn-primary btn-sm" data-return="' + LMS.escapeHtml(loan.id) + '">Return</button>';
            } else if (m.isUnpaidFine) {
              actionHtml = '<button type="button" class="btn btn-ghost-success btn-sm" data-pay-loan="' + LMS.escapeHtml(loan.id) + '">' + LMS.ICONS.wallet + '<span>Mark Paid</span></button>';
            } else {
              actionHtml = '<span class="cell-secondary">Completed</span>';
            }

            return (
              '<tr>' +
                '<td>' +
                  '<div class="cell-primary">' + LMS.escapeHtml(loan.bookTitle) + '</div>' +
                  '<div class="cell-secondary">' + LMS.escapeHtml(loan.memberName) + ' (' + LMS.escapeHtml(loan.memberCode) + ')</div>' +
                '</td>' +
                '<td>' +
                  '<div><strong>Issued:</strong> ' + LMS.formatDisplayDate(loan.issueDate) + '</div>' +
                  '<div class="cell-secondary"><strong>Due:</strong> ' + LMS.formatDisplayDate(loan.dueDate) +
                  (loan.returnDate ? ' · <strong>Returned:</strong> ' + LMS.formatDisplayDate(loan.returnDate) : '') +
                  '</div>' +
                '</td>' +
                '<td>' + statusBadge + '</td>' +
                '<td>' + fineHtml + '</td>' +
                '<td class="text-right">' + actionHtml + '</td>' +
              '</tr>'
            );
          }).join("") +
        '</tbody>' +
      '</table>';

    loansTableWrap.querySelectorAll("[data-return]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openReturnModal(btn.getAttribute("data-return"));
      });
    });

    loansTableWrap.querySelectorAll("[data-pay-loan]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleMarkFinePaid(btn.getAttribute("data-pay-loan"));
      });
    });
  }

  function updateReturnFinePreview() {
    if (!activeReturnLoan) return;
    var rDate = returnDateInput.value;
    LMS.setFieldError(returnDateInput, returnDateError, "");

    if (!LMS.isValidDateStr(rDate)) {
      returnFinePreview.className = "alert-box warning";
      returnFinePreview.textContent = "Choose a valid return date to calculate the fine.";
      returnPayNowRow.style.display = "none";
      return;
    }

    if (LMS.daysBetween(activeReturnLoan.issueDate, rDate) < 0) {
      LMS.setFieldError(returnDateInput, returnDateError, "Return date cannot be before issue date.");
      returnFinePreview.className = "alert-box danger";
      returnFinePreview.textContent = "Return date must be on or after " + LMS.formatDisplayDate(activeReturnLoan.issueDate) + ".";
      returnPayNowRow.style.display = "none";
      return;
    }

    var daysLate = Math.max(0, LMS.daysBetween(activeReturnLoan.dueDate, rDate));
    var fine = daysLate * LMS.RULES.FINE_PER_DAY;

    if (fine > 0) {
      returnFinePreview.className = "alert-box danger";
      returnFinePreview.innerHTML =
        "<strong>Late return:</strong> " + daysLate + " day(s) overdue &times; " + LMS.RULES.FINE_PER_DAY + " BDT = " +
        "<span class=\"fine-highlight\">" + LMS.formatCurrency(fine) + "</span>.";
      returnPayNowRow.style.display = "flex";
    } else {
      returnFinePreview.className = "alert-box success";
      returnFinePreview.innerHTML = "<strong>On time!</strong> No late fine applies (0 BDT).";
      returnPayNowRow.style.display = "none";
      returnPayNowCheckbox.checked = false;
    }
  }

  function openReturnModal(loanId) {
    var loan = LMS.getEnrichedLoans().find(function (l) { return l.id === loanId; });
    if (!loan || loan.metrics.isReturned) return;

    activeReturnLoan = loan;
    returnLoanIdInput.value = loan.id;
    returnDateInput.value = LMS.getToday();
    returnPayNowCheckbox.checked = false;

    returnLoanDetails.innerHTML =
      '<div class="detail-row"><span>Book</span><strong>' + LMS.escapeHtml(loan.bookTitle) + '</strong></div>' +
      '<div class="detail-row"><span>Member</span><strong>' + LMS.escapeHtml(loan.memberName + " (" + loan.memberCode + ")") + '</strong></div>' +
      '<div class="detail-row"><span>Issue Date</span><strong>' + LMS.formatDisplayDate(loan.issueDate) + '</strong></div>' +
      '<div class="detail-row"><span>Due Date</span><strong>' + LMS.formatDisplayDate(loan.dueDate) + '</strong></div>';

    updateReturnFinePreview();
    LMS.openModal("return-modal");
  }

  function handleMarkFinePaid(loanId) {
    var loan = LMS.getEnrichedLoans().find(function (l) { return l.id === loanId; });
    if (!loan) return;

    LMS.showConfirm({
      title: "Mark Fine as Paid",
      message: "Confirm payment of " + LMS.formatCurrency(loan.metrics.fineAmount) + " from " + loan.memberName + " for \"" + loan.bookTitle + "\"?",
      confirmText: "Mark Paid",
      variant: "success"
    }).then(function (confirmed) {
      if (!confirmed) return;
      var result = LMS.markLoanFinePaid(loanId);
      if (!result.ok) {
        LMS.showToast(result.error, "error");
        return;
      }
      LMS.showToast("Fine of " + LMS.formatCurrency(result.amountPaid) + " marked as paid.", "success");
      populateDropdowns();
      renderLoans();
    });
  }

  issueForm.addEventListener("submit", function (e) {
    e.preventDefault();
    showIssueError("");
    LMS.setFieldError(memberSelect, errMember, "");
    LMS.setFieldError(bookSelect, errBook, "");
    LMS.setFieldError(issueDateInput, errIssueDate, "");

    var memberId = memberSelect.value;
    var bookId = bookSelect.value;
    var issueDate = issueDateInput.value;

    var valid = true;
    if (!memberId) {
      LMS.setFieldError(memberSelect, errMember, "Please select a member.");
      valid = false;
    }
    if (!bookId) {
      LMS.setFieldError(bookSelect, errBook, "Please select a book.");
      valid = false;
    }
    if (!LMS.isValidDateStr(issueDate)) {
      LMS.setFieldError(issueDateInput, errIssueDate, "Please select a valid issue date.");
      valid = false;
    }
    if (!valid) return;

    var result = LMS.issueBook(memberId, bookId, issueDate);
    if (!result.ok) {
      showIssueError(result.error);
      LMS.showToast(result.error, "error");
      return;
    }

    LMS.showToast(
      "Book issued! Due date: " + LMS.formatDisplayDate(result.loan.dueDate) + ".",
      "success"
    );
    bookSelect.value = "";
    populateDropdowns();
    renderLoans();
  });

  returnForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!activeReturnLoan) return;

    var result = LMS.returnBook(
      activeReturnLoan.id,
      returnDateInput.value,
      returnPayNowCheckbox.checked
    );

    if (!result.ok) {
      LMS.setFieldError(returnDateInput, returnDateError, result.error);
      return;
    }

    LMS.closeModal("return-modal");
    activeReturnLoan = null;

    if (result.fineAmount > 0) {
      var paidMsg = result.loan.finePaid ? " (marked paid)" : " (unpaid)";
      LMS.showToast(
        "Book returned. Late fine: " + LMS.formatCurrency(result.fineAmount) + paidMsg + ".",
        result.loan.finePaid ? "success" : "warning"
      );
    } else {
      LMS.showToast("Book returned on time. No fine applied.", "success");
    }

    populateDropdowns();
    renderLoans();
  });

  memberSelect.addEventListener("change", function () {
    showIssueError("");
    LMS.setFieldError(memberSelect, errMember, "");
    updateMemberEligibility();
  });

  bookSelect.addEventListener("change", function () {
    showIssueError("");
    LMS.setFieldError(bookSelect, errBook, "");
  });

  issueDateInput.addEventListener("change", updateDueDatePreview);
  returnDateInput.addEventListener("change", updateReturnFinePreview);

  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      currentFilter = tab.getAttribute("data-filter");
      filterTabs.forEach(function (t) {
        t.classList.toggle("active", t === tab);
      });
      renderLoans();
    });
  });

  loanSearch.addEventListener("input", renderLoans);

  issueDateInput.value = LMS.getToday();
  updateDueDatePreview();
  populateDropdowns();
  renderLoans();
})();
