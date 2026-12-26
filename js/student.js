(function () {
  "use strict";

  var session = LMS.requireAuth(["student"]);
  if (!session) return;

  var member = session.memberId ? LMS.getMemberById(session.memberId) : null;

  LMS.renderShell({
    session: session,
    activePage: "student",
    title: "My Library",
    subtitle: member
      ? member.name + " (" + member.memberCode + ") · " + member.department
      : "Search books and view your borrowed items and fines"
  });

  var statsWrap = document.getElementById("student-stats");
  var statusBanner = document.getElementById("student-status-banner");
  var loanTabs = document.querySelectorAll("#student-loan-tabs .tab-btn");
  var loansWrap = document.getElementById("student-loans-wrap");

  var searchInput = document.getElementById("student-book-search");
  var searchField = document.getElementById("student-search-field");
  var categoryFilter = document.getElementById("student-category-filter");
  var availFilter = document.getElementById("student-avail-filter");
  var clearBtn = document.getElementById("student-clear-filters");
  var booksCount = document.getElementById("student-books-count");
  var booksWrap = document.getElementById("student-books-wrap");

  var currentLoanFilter = "active";

  function renderSummary() {
    var s = member
      ? LMS.getMemberSummary(member.id)
      : { activeLoans: 0, overdueLoans: 0, totalUnpaidFine: 0, paidFineTotal: 0 };

    statsWrap.innerHTML =
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Borrowed Books</div>' +
          '<div class="stat-value">' + s.activeLoans + ' / ' + LMS.RULES.MAX_BOOKS_PER_MEMBER + '</div>' +
          '<div class="stat-note">Maximum ' + LMS.RULES.MAX_BOOKS_PER_MEMBER + ' active books at a time</div>' +
        '</div>' +
        '<div class="stat-icon indigo">' + LMS.ICONS.books + '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Overdue Books</div>' +
          '<div class="stat-value">' + s.overdueLoans + '</div>' +
          '<div class="stat-note">' + (s.overdueLoans > 0 ? "Please return promptly" : "All borrowed books are on time") + '</div>' +
        '</div>' +
        '<div class="stat-icon ' + (s.overdueLoans > 0 ? "rose" : "emerald") + '">' + LMS.ICONS.clock + '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div>' +
          '<div class="stat-label">Unpaid Fines</div>' +
          '<div class="stat-value">' + LMS.formatCurrency(s.totalUnpaidFine) + '</div>' +
          '<div class="stat-note">' + (s.paidFineTotal > 0 ? "Previously paid: " + LMS.formatCurrency(s.paidFineTotal) : "Late fine rate: 5 BDT / day") + '</div>' +
        '</div>' +
        '<div class="stat-icon ' + (s.totalUnpaidFine > 0 ? "rose" : "emerald") + '">' + LMS.ICONS.wallet + '</div>' +
      '</div>';

    if (s.totalUnpaidFine > 0) {
      statusBanner.className = "alert-box danger";
      statusBanner.innerHTML =
        "<strong>Borrowing paused:</strong> You have unpaid fines totaling <strong>" +
        LMS.formatCurrency(s.totalUnpaidFine) +
        "</strong>. Please return any overdue books and ask the library admin to mark your fines as paid.";
    } else if (s.activeLoans >= LMS.RULES.MAX_BOOKS_PER_MEMBER) {
      statusBanner.className = "alert-box warning";
      statusBanner.innerHTML =
        "<strong>Borrow limit reached:</strong> You currently have " + s.activeLoans +
        " of " + LMS.RULES.MAX_BOOKS_PER_MEMBER + " allowed books borrowed. Return a book before borrowing another.";
    } else {
      var remaining = LMS.RULES.MAX_BOOKS_PER_MEMBER - s.activeLoans;
      statusBanner.className = "alert-box success";
      statusBanner.innerHTML =
        "<strong>Good standing!</strong> You can borrow <strong>" + remaining +
        "</strong> more book(s). Standard loan period is 14 days.";
    }
  }

  function renderMyLoans() {
    if (!member) {
      loansWrap.innerHTML = '<div class="empty-state">' + LMS.ICONS.alert + '<p>No linked member profile found for this account.</p></div>';
      return;
    }

    var today = LMS.getToday();
    var allLoans = LMS.getEnrichedLoans().filter(function (l) {
      return l.memberId === member.id;
    });

    var filtered = allLoans.filter(function (l) {
      if (currentLoanFilter === "active") return !l.metrics.isReturned;
      if (currentLoanFilter === "returned") return l.metrics.isReturned;
      return true;
    });

    if (filtered.length === 0) {
      var emptyMsg = currentLoanFilter === "active"
        ? "You have no borrowed books right now."
        : "No loan records found in this view.";
      loansWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.inbox +
          '<p>' + emptyMsg + '</p>' +
        '</div>';
      return;
    }

    loansWrap.innerHTML =
      '<table class="data-table">' +
        '<thead><tr>' +
          '<th>Book</th>' +
          '<th>Issue Date</th>' +
          '<th>Due Date</th>' +
          '<th>Return Date</th>' +
          '<th>Status</th>' +
          '<th>Fine</th>' +
        '</tr></thead>' +
        '<tbody>' +
          filtered.map(function (loan) {
            var m = loan.metrics;
            var dueNote = "";
            if (!m.isReturned) {
              var diff = LMS.daysBetween(today, loan.dueDate);
              if (diff < 0) {
                dueNote = '<div class="cell-secondary" style="color:var(--danger);font-weight:600;">' + Math.abs(diff) + ' day(s) overdue</div>';
              } else if (diff === 0) {
                dueNote = '<div class="cell-secondary" style="color:var(--warning);font-weight:600;">Due today</div>';
              } else {
                dueNote = '<div class="cell-secondary">' + diff + ' day(s) remaining</div>';
              }
            }

            var statusBadge = "";
            if (m.status === "returned") {
              statusBadge = '<span class="badge badge-success">Returned</span>';
            } else if (m.status === "overdue") {
              statusBadge = '<span class="badge badge-danger">Overdue</span>';
            } else {
              statusBadge = '<span class="badge badge-info">Borrowed</span>';
            }

            var fineBadge = '<span class="badge badge-neutral">0 BDT</span>';
            if (m.fineAmount > 0) {
              if (loan.finePaid) {
                fineBadge = '<span class="badge badge-success">' + LMS.formatCurrency(m.fineAmount) + ' · Paid</span>';
              } else if (m.isReturned) {
                fineBadge = '<span class="badge badge-danger">' + LMS.formatCurrency(m.fineAmount) + ' · Unpaid</span>';
              } else {
                fineBadge = '<span class="badge badge-warning">' + LMS.formatCurrency(m.fineAmount) + ' · Accruing</span>';
              }
            }

            return (
              '<tr>' +
                '<td>' +
                  '<div class="cell-primary">' + LMS.escapeHtml(loan.bookTitle) + '</div>' +
                  '<div class="cell-secondary mono">' + LMS.escapeHtml(loan.bookIsbn) + '</div>' +
                '</td>' +
                '<td>' + LMS.formatDisplayDate(loan.issueDate) + '</td>' +
                '<td><div>' + LMS.formatDisplayDate(loan.dueDate) + '</div>' + dueNote + '</td>' +
                '<td>' + (loan.returnDate ? LMS.formatDisplayDate(loan.returnDate) : "—") + '</td>' +
                '<td>' + statusBadge + '</td>' +
                '<td>' + fineBadge + '</td>' +
              '</tr>'
            );
          }).join("") +
        '</tbody>' +
      '</table>';
  }

  function populateCategories() {
    var existing = LMS.getBooks().map(function (b) { return b.category; });
    var unique = LMS.CATEGORIES.slice();
    existing.forEach(function (cat) {
      if (cat && unique.indexOf(cat) === -1) unique.push(cat);
    });
    unique.sort();

    categoryFilter.innerHTML = '<option value="">All Categories</option>' +
      unique.map(function (cat) {
        return '<option value="' + LMS.escapeHtml(cat) + '">' + LMS.escapeHtml(cat) + '</option>';
      }).join("");
  }

  function renderCatalog() {
    var allBooks = LMS.getBooksWithAvailability();
    var q = searchInput.value.trim().toLowerCase();
    var field = searchField.value;
    var cat = categoryFilter.value;
    var avail = availFilter.value;

    var filtered = allBooks.filter(function (book) {
      if (q) {
        var match = false;
        if (field === "title") match = book.title.toLowerCase().indexOf(q) !== -1;
        else if (field === "author") match = book.author.toLowerCase().indexOf(q) !== -1;
        else if (field === "isbn") match = book.isbn.toLowerCase().indexOf(q) !== -1;
        else {
          match =
            book.title.toLowerCase().indexOf(q) !== -1 ||
            book.author.toLowerCase().indexOf(q) !== -1 ||
            book.isbn.toLowerCase().indexOf(q) !== -1 ||
            book.category.toLowerCase().indexOf(q) !== -1;
        }
        if (!match) return false;
      }
      if (cat && book.category !== cat) return false;
      if (avail === "available" && book.availableCopies <= 0) return false;
      if (avail === "out" && book.availableCopies > 0) return false;
      return true;
    });

    booksCount.textContent = "Showing " + filtered.length + " of " + allBooks.length + " book(s)";

    if (filtered.length === 0) {
      booksWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.search +
          '<p>No books match your search criteria.</p>' +
        '</div>';
      return;
    }

    booksWrap.innerHTML =
      '<table class="data-table">' +
        '<thead><tr>' +
          '<th>Book</th>' +
          '<th>ISBN</th>' +
          '<th>Category</th>' +
          '<th class="text-center">Available</th>' +
          '<th>Status</th>' +
        '</tr></thead>' +
        '<tbody>' +
          filtered.map(function (book) {
            var isOut = book.availableCopies <= 0;
            return (
              '<tr>' +
                '<td>' +
                  '<div class="cell-primary">' + LMS.escapeHtml(book.title) + '</div>' +
                  '<div class="cell-secondary">' + LMS.escapeHtml(book.author) + (book.publishedYear ? ' · ' + book.publishedYear : '') + '</div>' +
                '</td>' +
                '<td class="mono">' + LMS.escapeHtml(book.isbn) + '</td>' +
                '<td><span class="badge badge-info">' + LMS.escapeHtml(book.category) + '</span></td>' +
                '<td class="text-center"><strong>' + book.availableCopies + '</strong> / ' + book.totalCopies + '</td>' +
                '<td>' + (isOut ? '<span class="badge badge-danger">Out of Stock</span>' : '<span class="badge badge-success">Available</span>') + '</td>' +
              '</tr>'
            );
          }).join("") +
        '</tbody>' +
      '</table>';
  }

  loanTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      currentLoanFilter = tab.getAttribute("data-filter");
      loanTabs.forEach(function (t) {
        t.classList.toggle("active", t === tab);
      });
      renderMyLoans();
    });
  });

  searchInput.addEventListener("input", renderCatalog);
  searchField.addEventListener("change", renderCatalog);
  categoryFilter.addEventListener("change", renderCatalog);
  availFilter.addEventListener("change", renderCatalog);
  clearBtn.addEventListener("click", function () {
    searchInput.value = "";
    searchField.value = "all";
    categoryFilter.value = "";
    availFilter.value = "";
    renderCatalog();
  });

  populateCategories();
  renderSummary();
  renderMyLoans();
  renderCatalog();
})();
