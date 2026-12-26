(function () {
  "use strict";

  var session = LMS.requireAuth(["admin"]);
  if (!session) return;

  LMS.renderShell({
    session: session,
    activePage: "dashboard",
    title: "Dashboard",
    subtitle: "Overview of books, members, loans, and overdue alerts"
  });

  var dateLabel = document.getElementById("dashboard-date-label");
  if (dateLabel) {
    dateLabel.textContent = "Today: " + LMS.formatDisplayDate(LMS.getToday());
  }

  function renderDashboard() {
    var stats = LMS.getDashboardStats();
    var loans = LMS.getEnrichedLoans();

    var statsGrid = document.getElementById("stats-grid");
    statsGrid.innerHTML =
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Total Books</div>' +
          '<div class="stat-value">' + stats.totalBooks + '</div>' +
          '<div class="stat-note">' + stats.totalCopies + ' total copies in catalog</div>' +
        '</div>' +
        '<div class="stat-icon indigo">' + LMS.ICONS.books + '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Issued Books</div>' +
          '<div class="stat-value">' + stats.issuedBooks + '</div>' +
          '<div class="stat-note">Currently borrowed by members</div>' +
        '</div>' +
        '<div class="stat-icon amber">' + LMS.ICONS.clock + '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Overdue Books</div>' +
          '<div class="stat-value">' + stats.overdueBooks + '</div>' +
          '<div class="stat-note">' + (stats.overdueBooks > 0 ? "Action required · 5 BDT/day" : "All active loans on time") + '</div>' +
        '</div>' +
        '<div class="stat-icon rose">' + LMS.ICONS.alert + '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Total Members</div>' +
          '<div class="stat-value">' + stats.totalMembers + '</div>' +
          '<div class="stat-note">Registered library members</div>' +
        '</div>' +
        '<div class="stat-icon emerald">' + LMS.ICONS.users + '</div>' +
      '</div>';

    var unpaidBanner = document.getElementById("total-unpaid-banner");
    if (unpaidBanner) {
      unpaidBanner.textContent = LMS.formatCurrency(stats.unpaidFineTotal);
    }

    // Overdue Table
    var overdueLoans = loans.filter(function (l) { return l.metrics.isOverdue; });
    var overdueWrap = document.getElementById("overdue-table-wrap");

    if (overdueLoans.length === 0) {
      overdueWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.check +
          '<p>No overdue books right now. Great job!</p>' +
        '</div>';
    } else {
      overdueWrap.innerHTML =
        '<table class="data-table">' +
          '<thead><tr>' +
            '<th>Book</th>' +
            '<th>Member</th>' +
            '<th>Due Date</th>' +
            '<th>Fine</th>' +
          '</tr></thead>' +
          '<tbody>' +
            overdueLoans.map(function (loan) {
              return (
                '<tr>' +
                  '<td><div class="cell-primary">' + LMS.escapeHtml(loan.bookTitle) + '</div><div class="cell-secondary mono">' + LMS.escapeHtml(loan.bookIsbn) + '</div></td>' +
                  '<td><div class="cell-primary">' + LMS.escapeHtml(loan.memberName) + '</div><div class="cell-secondary">' + LMS.escapeHtml(loan.memberCode) + '</div></td>' +
                  '<td><div>' + LMS.formatDisplayDate(loan.dueDate) + '</div><div class="cell-secondary" style="color:var(--danger);font-weight:600;">' + loan.metrics.daysLate + ' day(s) late</div></td>' +
                  '<td><span class="badge badge-danger">' + LMS.formatCurrency(loan.metrics.fineAmount) + '</span></td>' +
                '</tr>'
              );
            }).join("") +
          '</tbody>' +
        '</table>';
    }

    // Recent Transactions Table
    var recentLoans = loans.slice(0, 6);
    var recentWrap = document.getElementById("recent-table-wrap");

    if (recentLoans.length === 0) {
      recentWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.inbox +
          '<p>No loan records yet.</p>' +
        '</div>';
    } else {
      recentWrap.innerHTML =
        '<table class="data-table">' +
          '<thead><tr>' +
            '<th>Book</th>' +
            '<th>Member</th>' +
            '<th>Due Date</th>' +
            '<th>Status</th>' +
          '</tr></thead>' +
          '<tbody>' +
            recentLoans.map(function (loan) {
              var m = loan.metrics;
              var badge = "";
              if (m.status === "returned") {
                badge = m.isUnpaidFine
                  ? '<span class="badge badge-warning">Returned · Fine Unpaid</span>'
                  : '<span class="badge badge-success">Returned</span>';
              } else if (m.status === "overdue") {
                badge = '<span class="badge badge-danger">Overdue</span>';
              } else {
                badge = '<span class="badge badge-info">Active</span>';
              }

              return (
                '<tr>' +
                  '<td><div class="cell-primary">' + LMS.escapeHtml(loan.bookTitle) + '</div><div class="cell-secondary">Issued ' + LMS.formatDisplayDate(loan.issueDate) + '</div></td>' +
                  '<td><div class="cell-primary">' + LMS.escapeHtml(loan.memberName) + '</div><div class="cell-secondary">' + LMS.escapeHtml(loan.memberCode) + '</div></td>' +
                  '<td>' + LMS.formatDisplayDate(loan.dueDate) + '</td>' +
                  '<td>' + badge + '</td>' +
                '</tr>'
              );
            }).join("") +
          '</tbody>' +
        '</table>';
    }
  }

  renderDashboard();
})();
