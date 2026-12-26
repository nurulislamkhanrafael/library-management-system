(function () {
  "use strict";

  var session = LMS.requireAuth(["admin"]);
  if (!session) return;

  LMS.renderShell({
    session: session,
    activePage: "books",
    title: "Books Catalog",
    subtitle: "Add, edit, delete, search, and filter library books"
  });

  var searchInput = document.getElementById("book-search");
  var searchFieldSelect = document.getElementById("book-search-field");
  var categoryFilter = document.getElementById("book-category-filter");
  var availabilityFilter = document.getElementById("book-availability-filter");
  var clearBtn = document.getElementById("clear-book-filters");
  var addBookBtn = document.getElementById("add-book-btn");
  var countLabel = document.getElementById("books-count-label");
  var tableWrap = document.getElementById("books-table-wrap");

  var bookForm = document.getElementById("book-form");
  var modalTitle = document.getElementById("book-modal-title");
  var saveBtn = document.getElementById("book-save-btn");
  var formError = document.getElementById("book-form-error");
  var bookIdInput = document.getElementById("book-id");
  var titleInput = document.getElementById("book-title");
  var authorInput = document.getElementById("book-author");
  var isbnInput = document.getElementById("book-isbn");
  var categoryInput = document.getElementById("book-category");
  var copiesInput = document.getElementById("book-copies");
  var copiesHint = document.getElementById("book-copies-hint");
  var yearInput = document.getElementById("book-year");

  var errTitle = document.getElementById("book-title-error");
  var errAuthor = document.getElementById("book-author-error");
  var errIsbn = document.getElementById("book-isbn-error");
  var errCategory = document.getElementById("book-category-error");
  var errCopies = document.getElementById("book-copies-error");
  var errYear = document.getElementById("book-year-error");

  LMS.wireModalClose("book-modal");

  function populateCategories() {
    var existing = LMS.getBooks().map(function (b) { return b.category; });
    var unique = LMS.CATEGORIES.slice();
    existing.forEach(function (cat) {
      if (cat && unique.indexOf(cat) === -1) unique.push(cat);
    });
    unique.sort();

    var currentFilter = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="">All Categories</option>' +
      unique.map(function (cat) {
        return '<option value="' + LMS.escapeHtml(cat) + '">' + LMS.escapeHtml(cat) + '</option>';
      }).join("");
    categoryFilter.value = currentFilter;

    categoryInput.innerHTML = '<option value="">Select category</option>' +
      unique.map(function (cat) {
        return '<option value="' + LMS.escapeHtml(cat) + '">' + LMS.escapeHtml(cat) + '</option>';
      }).join("");
  }

  function clearFormErrors() {
    formError.style.display = "none";
    formError.textContent = "";
    LMS.setFieldError(titleInput, errTitle, "");
    LMS.setFieldError(authorInput, errAuthor, "");
    LMS.setFieldError(isbnInput, errIsbn, "");
    LMS.setFieldError(categoryInput, errCategory, "");
    LMS.setFieldError(copiesInput, errCopies, "");
    LMS.setFieldError(yearInput, errYear, "");
  }

  function showFormError(message) {
    formError.textContent = message;
    formError.style.display = "block";
  }

  function openAddModal() {
    clearFormErrors();
    bookIdInput.value = "";
    bookForm.reset();
    copiesInput.value = "1";
    copiesHint.textContent = "";
    modalTitle.textContent = "Add New Book";
    saveBtn.textContent = "Add Book";
    LMS.openModal("book-modal");
    titleInput.focus();
  }

  function openEditModal(bookId) {
    var book = LMS.getBookById(bookId);
    if (!book) return;

    clearFormErrors();
    bookIdInput.value = book.id;
    titleInput.value = book.title;
    authorInput.value = book.author;
    isbnInput.value = book.isbn;
    categoryInput.value = book.category;
    copiesInput.value = book.totalCopies;
    yearInput.value = book.publishedYear || "";
    copiesHint.textContent = book.activeLoansCount > 0
      ? "Currently borrowed: " + book.activeLoansCount + " copy/copies (minimum allowed)."
      : "";
    modalTitle.textContent = "Edit Book";
    saveBtn.textContent = "Update Book";
    LMS.openModal("book-modal");
    titleInput.focus();
  }

  function handleDeleteBook(bookId) {
    var book = LMS.getBookById(bookId);
    if (!book) return;

    if (book.activeLoansCount > 0) {
      LMS.showToast(
        "Cannot delete \"" + book.title + "\" because it has " + book.activeLoansCount + " active loan(s). Return all borrowed copies first.",
        "error"
      );
      return;
    }

    LMS.showConfirm({
      title: "Delete Book",
      message: "Are you sure you want to delete \"" + book.title + "\" (" + book.isbn + ")? This action cannot be undone.",
      confirmText: "Delete Book",
      variant: "danger"
    }).then(function (confirmed) {
      if (!confirmed) return;
      var result = LMS.deleteBook(bookId);
      if (!result.ok) {
        LMS.showToast(result.error, "error");
        return;
      }
      LMS.showToast("Book deleted successfully.", "success");
      populateCategories();
      renderBooks();
    });
  }

  function getFilteredBooks() {
    var books = LMS.getBooksWithAvailability();
    var query = searchInput.value.trim().toLowerCase();
    var field = searchFieldSelect.value;
    var category = categoryFilter.value;
    var avail = availabilityFilter.value;

    return books.filter(function (book) {
      if (query) {
        var matchesQuery = false;
        if (field === "title") matchesQuery = book.title.toLowerCase().indexOf(query) !== -1;
        else if (field === "author") matchesQuery = book.author.toLowerCase().indexOf(query) !== -1;
        else if (field === "isbn") matchesQuery = book.isbn.toLowerCase().indexOf(query) !== -1;
        else {
          matchesQuery =
            book.title.toLowerCase().indexOf(query) !== -1 ||
            book.author.toLowerCase().indexOf(query) !== -1 ||
            book.isbn.toLowerCase().indexOf(query) !== -1 ||
            book.category.toLowerCase().indexOf(query) !== -1;
        }
        if (!matchesQuery) return false;
      }

      if (category && book.category !== category) return false;
      if (avail === "available" && book.availableCopies <= 0) return false;
      if (avail === "out" && book.availableCopies > 0) return false;

      return true;
    });
  }

  function renderBooks() {
    var allBooks = LMS.getBooksWithAvailability();
    var filtered = getFilteredBooks();
    countLabel.textContent = "Showing " + filtered.length + " of " + allBooks.length + " book(s)";

    if (filtered.length === 0) {
      tableWrap.innerHTML =
        '<div class="empty-state">' +
          LMS.ICONS.search +
          '<p>No books match your current search or filters.</p>' +
        '</div>';
      return;
    }

    tableWrap.innerHTML =
      '<table class="data-table">' +
        '<thead><tr>' +
          '<th>Book</th>' +
          '<th>ISBN</th>' +
          '<th>Category</th>' +
          '<th class="text-center">Copies</th>' +
          '<th>Status</th>' +
          '<th class="text-right">Actions</th>' +
        '</tr></thead>' +
        '<tbody>' +
          filtered.map(function (book) {
            var isOut = book.availableCopies === 0;
            var statusBadge = isOut
              ? '<span class="badge badge-danger">Out of Stock</span>'
              : '<span class="badge badge-success">' + book.availableCopies + ' Available</span>';
            var deleteTooltip = book.activeLoansCount > 0
              ? ' title="Cannot delete: has active loans"'
              : '';

            return (
              '<tr>' +
                '<td>' +
                  '<div class="cell-primary">' + LMS.escapeHtml(book.title) + '</div>' +
                  '<div class="cell-secondary">' + LMS.escapeHtml(book.author) + (book.publishedYear ? ' · ' + book.publishedYear : '') + '</div>' +
                '</td>' +
                '<td class="mono">' + LMS.escapeHtml(book.isbn) + '</td>' +
                '<td><span class="badge badge-info">' + LMS.escapeHtml(book.category) + '</span></td>' +
                '<td class="text-center">' +
                  '<strong>' + book.availableCopies + '</strong> / ' + book.totalCopies +
                  (book.activeLoansCount > 0 ? '<div class="cell-secondary">' + book.activeLoansCount + ' issued</div>' : '') +
                '</td>' +
                '<td>' + statusBadge + '</td>' +
                '<td class="text-right">' +
                  '<div class="action-group">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-edit="' + LMS.escapeHtml(book.id) + '">' + LMS.ICONS.edit + '<span>Edit</span></button>' +
                    '<button type="button" class="btn btn-ghost-danger btn-sm" data-delete="' + LMS.escapeHtml(book.id) + '"' + deleteTooltip + '>' + LMS.ICONS.trash + '<span>Delete</span></button>' +
                  '</div>' +
                '</td>' +
              '</tr>'
            );
          }).join("") +
        '</tbody>' +
      '</table>';

    tableWrap.querySelectorAll("[data-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openEditModal(btn.getAttribute("data-edit"));
      });
    });

    tableWrap.querySelectorAll("[data-delete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleDeleteBook(btn.getAttribute("data-delete"));
      });
    });
  }

  bookForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors();

    var id = bookIdInput.value;
    var data = {
      title: titleInput.value.trim(),
      author: authorInput.value.trim(),
      isbn: isbnInput.value.trim(),
      category: categoryInput.value.trim(),
      totalCopies: copiesInput.value.trim() === "" ? NaN : Number(copiesInput.value),
      publishedYear: yearInput.value.trim()
    };

    var valid = true;
    if (!data.title) {
      LMS.setFieldError(titleInput, errTitle, "Title is required.");
      valid = false;
    }
    if (!data.author) {
      LMS.setFieldError(authorInput, errAuthor, "Author is required.");
      valid = false;
    }
    if (!data.isbn) {
      LMS.setFieldError(isbnInput, errIsbn, "ISBN is required.");
      valid = false;
    }
    if (!data.category) {
      LMS.setFieldError(categoryInput, errCategory, "Please choose a category.");
      valid = false;
    }
    if (!Number.isInteger(data.totalCopies) || data.totalCopies < 1) {
      LMS.setFieldError(copiesInput, errCopies, "Enter a whole number of at least 1.");
      valid = false;
    }
    if (data.publishedYear) {
      var yr = Number(data.publishedYear);
      if (!Number.isInteger(yr) || yr < 1000 || yr > new Date().getFullYear() + 1) {
        LMS.setFieldError(yearInput, errYear, "Enter a valid year.");
        valid = false;
      }
    }

    if (!valid) return;

    var result = id ? LMS.updateBook(id, data) : LMS.addBook(data);
    if (!result.ok) {
      showFormError(result.error);
      return;
    }

    LMS.closeModal("book-modal");
    LMS.showToast(id ? "Book updated successfully." : "Book added to catalog.", "success");
    populateCategories();
    renderBooks();
  });

  addBookBtn.addEventListener("click", openAddModal);
  searchInput.addEventListener("input", renderBooks);
  searchFieldSelect.addEventListener("change", renderBooks);
  categoryFilter.addEventListener("change", renderBooks);
  availabilityFilter.addEventListener("change", renderBooks);
  clearBtn.addEventListener("click", function () {
    searchInput.value = "";
    searchFieldSelect.value = "all";
    categoryFilter.value = "";
    availabilityFilter.value = "";
    renderBooks();
  });

  populateCategories();
  renderBooks();
})();
