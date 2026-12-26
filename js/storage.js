/* ============================================================
   Library Management System - Storage, Rules & Shared UI Helpers
   Plain script (no ES modules) so it works via file:// directly
   ============================================================ */

(function (window) {
  "use strict";

  var KEYS = {
    BOOKS: "lms_books",
    MEMBERS: "lms_members",
    USERS: "lms_users",
    LOANS: "lms_loans",
    SESSION: "lms_session",
    INITIALIZED: "lms_initialized"
  };

  var RULES = {
    MAX_BOOKS_PER_MEMBER: 3,
    LOAN_PERIOD_DAYS: 14,
    FINE_PER_DAY: 5,
    CURRENCY: "BDT"
  };

  var CATEGORIES = [
    "Computer Science",
    "Fiction",
    "Science",
    "History",
    "Mathematics",
    "Business",
    "Literature"
  ];

  /* ----------------------------------------------------------
     Inline SVG Icons (Zero external dependencies)
     ---------------------------------------------------------- */
  var ICONS = {
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>'
  };

  /* ----------------------------------------------------------
     Storage Helpers
     ---------------------------------------------------------- */
  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  function generateId(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  /* ----------------------------------------------------------
     Local Date Helpers (timezone-safe YYYY-MM-DD)
     ---------------------------------------------------------- */
  function formatDateISO(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function getToday() {
    return formatDateISO(new Date());
  }

  function parseDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    var parts = dateStr.split("-");
    if (parts.length !== 3) return null;
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    if (!y || !m || !d) return null;
    var dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime())) return null;
    return dt;
  }

  function isValidDateStr(dateStr) {
    var dt = parseDate(dateStr);
    return dt !== null && formatDateISO(dt) === dateStr;
  }

  function addDays(dateStr, days) {
    var dt = parseDate(dateStr);
    if (!dt) return "";
    dt.setDate(dt.getDate() + Number(days));
    return formatDateISO(dt);
  }

  function daysBetween(startStr, endStr) {
    var start = parseDate(startStr);
    var end = parseDate(endStr);
    if (!start || !end) return 0;
    var diffMs = end.getTime() - start.getTime();
    return Math.round(diffMs / 86400000);
  }

  function formatDisplayDate(dateStr) {
    var dt = parseDate(dateStr);
    if (!dt) return "—";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return dt.getDate() + " " + months[dt.getMonth()] + " " + dt.getFullYear();
  }

  function formatCurrency(amount) {
    var num = Number(amount) || 0;
    return num + " " + RULES.CURRENCY;
  }

  /* ----------------------------------------------------------
     Seed Sample Data (runs automatically on first load)
     ---------------------------------------------------------- */
  function buildSampleData() {
    var today = getToday();

    var books = [
      {
        id: "b1",
        title: "Clean Code",
        author: "Robert C. Martin",
        isbn: "978-0132350884",
        category: "Computer Science",
        totalCopies: 3,
        publishedYear: 2008,
        createdAt: addDays(today, -60)
      },
      {
        id: "b2",
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        isbn: "978-0262046305",
        category: "Computer Science",
        totalCopies: 2,
        publishedYear: 2022,
        createdAt: addDays(today, -58)
      },
      {
        id: "b3",
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt & David Thomas",
        isbn: "978-0135957059",
        category: "Computer Science",
        totalCopies: 3,
        publishedYear: 2019,
        createdAt: addDays(today, -55)
      },
      {
        id: "b4",
        title: "Atomic Habits",
        author: "James Clear",
        isbn: "978-0735211292",
        category: "Business",
        totalCopies: 4,
        publishedYear: 2018,
        createdAt: addDays(today, -52)
      },
      {
        id: "b5",
        title: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari",
        isbn: "978-0062316097",
        category: "History",
        totalCopies: 3,
        publishedYear: 2015,
        createdAt: addDays(today, -48)
      },
      {
        id: "b6",
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        isbn: "978-0553380163",
        category: "Science",
        totalCopies: 2,
        publishedYear: 1998,
        createdAt: addDays(today, -45)
      },
      {
        id: "b7",
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        isbn: "978-0060935467",
        category: "Fiction",
        totalCopies: 3,
        publishedYear: 1960,
        createdAt: addDays(today, -42)
      },
      {
        id: "b8",
        title: "1984",
        author: "George Orwell",
        isbn: "978-0451524935",
        category: "Fiction",
        totalCopies: 2,
        publishedYear: 1949,
        createdAt: addDays(today, -40)
      },
      {
        id: "b9",
        title: "Linear Algebra Done Right",
        author: "Sheldon Axler",
        isbn: "978-3319110790",
        category: "Mathematics",
        totalCopies: 2,
        publishedYear: 2015,
        createdAt: addDays(today, -36)
      },
      {
        id: "b10",
        title: "The Lean Startup",
        author: "Eric Ries",
        isbn: "978-0307887894",
        category: "Business",
        totalCopies: 3,
        publishedYear: 2011,
        createdAt: addDays(today, -32)
      },
      {
        id: "b11",
        title: "Cosmos",
        author: "Carl Sagan",
        isbn: "978-0345539434",
        category: "Science",
        totalCopies: 2,
        publishedYear: 1980,
        createdAt: addDays(today, -28)
      },
      {
        id: "b12",
        title: "Discrete Mathematics and Its Applications",
        author: "Kenneth H. Rosen",
        isbn: "978-0073383095",
        category: "Mathematics",
        totalCopies: 3,
        publishedYear: 2019,
        createdAt: addDays(today, -24)
      }
    ];

    var members = [
      {
        id: "m1",
        memberCode: "MEM-001",
        name: "Rafiqul Islam",
        email: "rafiq@library.edu",
        phone: "01711-234567",
        department: "Computer Science",
        joinedDate: addDays(today, -120)
      },
      {
        id: "m2",
        memberCode: "MEM-002",
        name: "Nusrat Jahan",
        email: "nusrat@library.edu",
        phone: "01812-345678",
        department: "English Literature",
        joinedDate: addDays(today, -95)
      },
      {
        id: "m3",
        memberCode: "MEM-003",
        name: "Tanvir Ahmed",
        email: "tanvir@library.edu",
        phone: "01913-456789",
        department: "Electrical Engineering",
        joinedDate: addDays(today, -80)
      },
      {
        id: "m4",
        memberCode: "MEM-004",
        name: "Farhana Rahman",
        email: "farhana@library.edu",
        phone: "01614-567890",
        department: "Business Administration",
        joinedDate: addDays(today, -65)
      },
      {
        id: "m5",
        memberCode: "MEM-005",
        name: "Kamal Hossain",
        email: "kamal@library.edu",
        phone: "01515-678901",
        department: "Mathematics",
        joinedDate: addDays(today, -45)
      }
    ];

    var users = [
      {
        id: "u_admin",
        username: "admin",
        email: "admin@library.edu",
        password: "admin123",
        role: "admin",
        name: "Library Admin",
        memberId: null
      },
      {
        id: "u_m1",
        username: "rafiq",
        email: "rafiq@library.edu",
        password: "student123",
        role: "student",
        name: "Rafiqul Islam",
        memberId: "m1"
      },
      {
        id: "u_m2",
        username: "nusrat",
        email: "nusrat@library.edu",
        password: "student123",
        role: "student",
        name: "Nusrat Jahan",
        memberId: "m2"
      },
      {
        id: "u_m3",
        username: "tanvir",
        email: "tanvir@library.edu",
        password: "student123",
        role: "student",
        name: "Tanvir Ahmed",
        memberId: "m3"
      },
      {
        id: "u_m4",
        username: "farhana",
        email: "farhana@library.edu",
        password: "student123",
        role: "student",
        name: "Farhana Rahman",
        memberId: "m4"
      },
      {
        id: "u_m5",
        username: "kamal",
        email: "kamal@library.edu",
        password: "student123",
        role: "student",
        name: "Kamal Hossain",
        memberId: "m5"
      }
    ];

    var loans = [
      // Rafiqul: 1 active overdue loan (6 days late = 30 BDT live fine)
      {
        id: "l1",
        bookId: "b2",
        bookTitleSnapshot: "Introduction to Algorithms",
        bookIsbnSnapshot: "978-0262046305",
        memberId: "m1",
        memberNameSnapshot: "Rafiqul Islam",
        memberCodeSnapshot: "MEM-001",
        issueDate: addDays(today, -20),
        dueDate: addDays(today, -6),
        returnDate: null,
        fineAmount: 0,
        finePaid: false,
        finePaidDate: null
      },
      // Rafiqul: 1 active on-time loan
      {
        id: "l2",
        bookId: "b3",
        bookTitleSnapshot: "The Pragmatic Programmer",
        bookIsbnSnapshot: "978-0135957059",
        memberId: "m1",
        memberNameSnapshot: "Rafiqul Islam",
        memberCodeSnapshot: "MEM-001",
        issueDate: addDays(today, -5),
        dueDate: addDays(today, 9),
        returnDate: null,
        fineAmount: 0,
        finePaid: false,
        finePaidDate: null
      },
      // Nusrat: 1 returned late loan with unpaid fine (4 days late = 20 BDT)
      {
        id: "l3",
        bookId: "b8",
        bookTitleSnapshot: "1984",
        bookIsbnSnapshot: "978-0451524935",
        memberId: "m2",
        memberNameSnapshot: "Nusrat Jahan",
        memberCodeSnapshot: "MEM-002",
        issueDate: addDays(today, -25),
        dueDate: addDays(today, -11),
        returnDate: addDays(today, -7),
        fineAmount: 20,
        finePaid: false,
        finePaidDate: null
      },
      // Tanvir: 3 active loans (reaches max limit of 3 books; also makes b2 have 0 available copies)
      {
        id: "l4",
        bookId: "b1",
        bookTitleSnapshot: "Clean Code",
        bookIsbnSnapshot: "978-0132350884",
        memberId: "m3",
        memberNameSnapshot: "Tanvir Ahmed",
        memberCodeSnapshot: "MEM-003",
        issueDate: addDays(today, -8),
        dueDate: addDays(today, 6),
        returnDate: null,
        fineAmount: 0,
        finePaid: false,
        finePaidDate: null
      },
      {
        id: "l5",
        bookId: "b2",
        bookTitleSnapshot: "Introduction to Algorithms",
        bookIsbnSnapshot: "978-0262046305",
        memberId: "m3",
        memberNameSnapshot: "Tanvir Ahmed",
        memberCodeSnapshot: "MEM-003",
        issueDate: addDays(today, -4),
        dueDate: addDays(today, 10),
        returnDate: null,
        fineAmount: 0,
        finePaid: false,
        finePaidDate: null
      },
      {
        id: "l6",
        bookId: "b4",
        bookTitleSnapshot: "Atomic Habits",
        bookIsbnSnapshot: "978-0735211292",
        memberId: "m3",
        memberNameSnapshot: "Tanvir Ahmed",
        memberCodeSnapshot: "MEM-003",
        issueDate: addDays(today, -2),
        dueDate: addDays(today, 12),
        returnDate: null,
        fineAmount: 0,
        finePaid: false,
        finePaidDate: null
      },
      // Kamal: 1 returned on-time loan
      {
        id: "l7",
        bookId: "b10",
        bookTitleSnapshot: "The Lean Startup",
        bookIsbnSnapshot: "978-0307887894",
        memberId: "m5",
        memberNameSnapshot: "Kamal Hossain",
        memberCodeSnapshot: "MEM-005",
        issueDate: addDays(today, -18),
        dueDate: addDays(today, -4),
        returnDate: addDays(today, -6),
        fineAmount: 0,
        finePaid: false,
        finePaidDate: null
      },
      // Farhana: 1 returned late loan with fine already paid
      {
        id: "l8",
        bookId: "b7",
        bookTitleSnapshot: "To Kill a Mockingbird",
        bookIsbnSnapshot: "978-0060935467",
        memberId: "m4",
        memberNameSnapshot: "Farhana Rahman",
        memberCodeSnapshot: "MEM-004",
        issueDate: addDays(today, -30),
        dueDate: addDays(today, -16),
        returnDate: addDays(today, -13),
        fineAmount: 15,
        finePaid: true,
        finePaidDate: addDays(today, -12)
      }
    ];

    return { books: books, members: members, users: users, loans: loans };
  }

  function initStorage() {
    if (window.localStorage.getItem(KEYS.INITIALIZED) === "true") {
      return;
    }
    var sample = buildSampleData();
    writeJSON(KEYS.BOOKS, sample.books);
    writeJSON(KEYS.MEMBERS, sample.members);
    writeJSON(KEYS.USERS, sample.users);
    writeJSON(KEYS.LOANS, sample.loans);
    window.localStorage.setItem(KEYS.INITIALIZED, "true");
  }

  function resetDemoData() {
    var sample = buildSampleData();
    writeJSON(KEYS.BOOKS, sample.books);
    writeJSON(KEYS.MEMBERS, sample.members);
    writeJSON(KEYS.USERS, sample.users);
    writeJSON(KEYS.LOANS, sample.loans);
    window.localStorage.removeItem(KEYS.SESSION);
    window.localStorage.setItem(KEYS.INITIALIZED, "true");
  }

  /* ----------------------------------------------------------
     Raw Collections & Core Getters
     ---------------------------------------------------------- */
  function getBooks() {
    initStorage();
    return readJSON(KEYS.BOOKS, []);
  }

  function saveBooks(books) {
    writeJSON(KEYS.BOOKS, books);
  }

  function getMembers() {
    initStorage();
    return readJSON(KEYS.MEMBERS, []);
  }

  function saveMembers(members) {
    writeJSON(KEYS.MEMBERS, members);
  }

  function getUsers() {
    initStorage();
    return readJSON(KEYS.USERS, []);
  }

  function saveUsers(users) {
    writeJSON(KEYS.USERS, users);
  }

  function getLoans() {
    initStorage();
    return readJSON(KEYS.LOANS, []);
  }

  function saveLoans(loans) {
    writeJSON(KEYS.LOANS, loans);
  }

  /* ----------------------------------------------------------
     Authentication & Session
     ---------------------------------------------------------- */
  function getSession() {
    initStorage();
    return readJSON(KEYS.SESSION, null);
  }

  function login(identifier, password, role) {
    var cleanId = String(identifier || "").trim().toLowerCase();
    var cleanPass = String(password || "");
    if (!cleanId || !cleanPass) {
      return { ok: false, error: "Please enter both username/email and password." };
    }

    var users = getUsers();
    var matched = users.find(function (u) {
      var roleMatch = !role || u.role === role;
      var idMatch = u.username.toLowerCase() === cleanId || (u.email && u.email.toLowerCase() === cleanId);
      return roleMatch && idMatch;
    });

    if (!matched || matched.password !== cleanPass) {
      return {
        ok: false,
        error: "Invalid " + (role ? role + " " : "") + "credentials. Please check and try again."
      };
    }

    var session = {
      userId: matched.id,
      username: matched.username,
      role: matched.role,
      name: matched.name,
      memberId: matched.memberId || null
    };
    writeJSON(KEYS.SESSION, session);
    return { ok: true, session: session };
  }

  function logout() {
    window.localStorage.removeItem(KEYS.SESSION);
    window.location.href = "index.html";
  }

  function requireAuth(allowedRoles) {
    var session = getSession();
    if (!session) {
      window.location.href = "index.html";
      return null;
    }
    if (allowedRoles && allowedRoles.indexOf(session.role) === -1) {
      window.location.href = session.role === "admin" ? "dashboard.html" : "student.html";
      return null;
    }
    return session;
  }

  /* ----------------------------------------------------------
     Derived Metrics & Business Rules
     ---------------------------------------------------------- */
  function getLoanMetrics(loan) {
    var today = getToday();
    var isReturned = Boolean(loan.returnDate);
    var daysLate = 0;
    var fineAmount = 0;
    var isOverdue = false;

    if (isReturned) {
      daysLate = Math.max(0, daysBetween(loan.dueDate, loan.returnDate));
      fineAmount = typeof loan.fineAmount === "number" ? loan.fineAmount : daysLate * RULES.FINE_PER_DAY;
    } else {
      daysLate = Math.max(0, daysBetween(loan.dueDate, today));
      fineAmount = daysLate * RULES.FINE_PER_DAY;
      isOverdue = daysLate > 0;
    }

    var isUnpaidFine = fineAmount > 0 && !loan.finePaid;
    var status = isReturned ? "returned" : (isOverdue ? "overdue" : "active");

    return {
      isReturned: isReturned,
      isOverdue: isOverdue,
      daysLate: daysLate,
      fineAmount: fineAmount,
      isUnpaidFine: isUnpaidFine,
      status: status
    };
  }

  function getActiveLoansForBook(bookId) {
    return getLoans().filter(function (l) {
      return l.bookId === bookId && !l.returnDate;
    });
  }

  function getBookWithAvailability(book) {
    var activeCount = getActiveLoansForBook(book.id).length;
    var availableCopies = Math.max(0, Number(book.totalCopies) - activeCount);
    return Object.assign({}, book, {
      activeLoansCount: activeCount,
      availableCopies: availableCopies
    });
  }

  function getBooksWithAvailability() {
    var books = getBooks();
    var loans = getLoans();
    var activeByBook = {};

    loans.forEach(function (l) {
      if (!l.returnDate) {
        activeByBook[l.bookId] = (activeByBook[l.bookId] || 0) + 1;
      }
    });

    return books.map(function (book) {
      var activeCount = activeByBook[book.id] || 0;
      return Object.assign({}, book, {
        activeLoansCount: activeCount,
        availableCopies: Math.max(0, Number(book.totalCopies) - activeCount)
      });
    });
  }

  function getBookById(bookId) {
    var found = getBooks().find(function (b) { return b.id === bookId; });
    return found ? getBookWithAvailability(found) : null;
  }

  function getMemberSummary(memberId) {
    var loans = getLoans().filter(function (l) { return l.memberId === memberId; });
    var activeLoans = 0;
    var overdueLoans = 0;
    var unpaidReturnedFine = 0;
    var unpaidAccruingFine = 0;
    var paidFineTotal = 0;

    loans.forEach(function (loan) {
      var m = getLoanMetrics(loan);
      if (!m.isReturned) {
        activeLoans += 1;
        if (m.isOverdue) {
          overdueLoans += 1;
          unpaidAccruingFine += m.fineAmount;
        }
      } else {
        if (m.isUnpaidFine) {
          unpaidReturnedFine += m.fineAmount;
        }
      }
      if (m.fineAmount > 0 && loan.finePaid) {
        paidFineTotal += m.fineAmount;
      }
    });

    var totalUnpaidFine = unpaidReturnedFine + unpaidAccruingFine;

    return {
      totalLoans: loans.length,
      activeLoans: activeLoans,
      overdueLoans: overdueLoans,
      unpaidReturnedFine: unpaidReturnedFine,
      unpaidAccruingFine: unpaidAccruingFine,
      totalUnpaidFine: totalUnpaidFine,
      paidFineTotal: paidFineTotal,
      canBorrow: activeLoans < RULES.MAX_BOOKS_PER_MEMBER && totalUnpaidFine === 0
    };
  }

  function getMembersWithStats() {
    var members = getMembers();
    var users = getUsers();
    var userByMember = {};
    users.forEach(function (u) {
      if (u.memberId) userByMember[u.memberId] = u;
    });

    return members.map(function (member) {
      var summary = getMemberSummary(member.id);
      var linkedUser = userByMember[member.id] || null;
      return Object.assign({}, member, {
        stats: summary,
        username: linkedUser ? linkedUser.username : ""
      });
    });
  }

  function getMemberById(memberId) {
    return getMembers().find(function (m) { return m.id === memberId; }) || null;
  }

  function getEnrichedLoans() {
    var loans = getLoans();
    var booksById = {};
    var membersById = {};

    getBooks().forEach(function (b) { booksById[b.id] = b; });
    getMembers().forEach(function (m) { membersById[m.id] = m; });

    return loans.map(function (loan) {
      var book = booksById[loan.bookId];
      var member = membersById[loan.memberId];
      var metrics = getLoanMetrics(loan);
      return Object.assign({}, loan, {
        bookTitle: book ? book.title : (loan.bookTitleSnapshot || "Deleted Book"),
        bookIsbn: book ? book.isbn : (loan.bookIsbnSnapshot || "—"),
        bookAuthor: book ? book.author : "",
        memberName: member ? member.name : (loan.memberNameSnapshot || "Deleted Member"),
        memberCode: member ? member.memberCode : (loan.memberCodeSnapshot || "—"),
        metrics: metrics
      });
    }).sort(function (a, b) {
      if (a.issueDate !== b.issueDate) return a.issueDate < b.issueDate ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
  }

  function getDashboardStats() {
    var books = getBooks();
    var totalCopies = books.reduce(function (sum, b) { return sum + Number(b.totalCopies || 0); }, 0);
    var members = getMembers();
    var enrichedLoans = getEnrichedLoans();

    var issuedCount = 0;
    var overdueCount = 0;
    var unpaidFineTotal = 0;

    enrichedLoans.forEach(function (l) {
      if (!l.metrics.isReturned) issuedCount += 1;
      if (l.metrics.isOverdue) overdueCount += 1;
      if (l.metrics.isUnpaidFine) unpaidFineTotal += l.metrics.fineAmount;
    });

    return {
      totalBooks: books.length,
      totalCopies: totalCopies,
      issuedBooks: issuedCount,
      overdueBooks: overdueCount,
      totalMembers: members.length,
      unpaidFineTotal: unpaidFineTotal
    };
  }

  /* ----------------------------------------------------------
     Books CRUD
     ---------------------------------------------------------- */
  function addBook(data) {
    var title = String(data.title || "").trim();
    var author = String(data.author || "").trim();
    var isbn = String(data.isbn || "").trim();
    var category = String(data.category || "").trim();
    var totalCopies = Number(data.totalCopies);
    var publishedYear = data.publishedYear ? Number(data.publishedYear) : null;

    if (!title || !author || !isbn || !category) {
      return { ok: false, error: "Title, author, ISBN, and category are required." };
    }
    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      return { ok: false, error: "Total copies must be a whole number of at least 1." };
    }
    if (publishedYear !== null && (!Number.isInteger(publishedYear) || publishedYear < 1000 || publishedYear > new Date().getFullYear() + 1)) {
      return { ok: false, error: "Please enter a valid published year." };
    }

    var books = getBooks();
    var duplicate = books.find(function (b) {
      return b.isbn.toLowerCase() === isbn.toLowerCase();
    });
    if (duplicate) {
      return { ok: false, error: "A book with ISBN \"" + isbn + "\" already exists." };
    }

    var newBook = {
      id: generateId("b"),
      title: title,
      author: author,
      isbn: isbn,
      category: category,
      totalCopies: totalCopies,
      publishedYear: publishedYear,
      createdAt: getToday()
    };

    books.unshift(newBook);
    saveBooks(books);
    return { ok: true, book: newBook };
  }

  function updateBook(bookId, data) {
    var books = getBooks();
    var idx = books.findIndex(function (b) { return b.id === bookId; });
    if (idx === -1) return { ok: false, error: "Book not found." };

    var title = String(data.title || "").trim();
    var author = String(data.author || "").trim();
    var isbn = String(data.isbn || "").trim();
    var category = String(data.category || "").trim();
    var totalCopies = Number(data.totalCopies);
    var publishedYear = data.publishedYear ? Number(data.publishedYear) : null;

    if (!title || !author || !isbn || !category) {
      return { ok: false, error: "Title, author, ISBN, and category are required." };
    }
    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      return { ok: false, error: "Total copies must be a whole number of at least 1." };
    }
    if (publishedYear !== null && (!Number.isInteger(publishedYear) || publishedYear < 1000 || publishedYear > new Date().getFullYear() + 1)) {
      return { ok: false, error: "Please enter a valid published year." };
    }

    var activeCount = getActiveLoansForBook(bookId).length;
    if (totalCopies < activeCount) {
      return {
        ok: false,
        error: "Total copies cannot be less than currently borrowed copies (" + activeCount + ")."
      };
    }

    var duplicate = books.find(function (b) {
      return b.id !== bookId && b.isbn.toLowerCase() === isbn.toLowerCase();
    });
    if (duplicate) {
      return { ok: false, error: "Another book with ISBN \"" + isbn + "\" already exists." };
    }

    books[idx] = Object.assign({}, books[idx], {
      title: title,
      author: author,
      isbn: isbn,
      category: category,
      totalCopies: totalCopies,
      publishedYear: publishedYear
    });
    saveBooks(books);
    return { ok: true, book: books[idx] };
  }

  function deleteBook(bookId) {
    var books = getBooks();
    var target = books.find(function (b) { return b.id === bookId; });
    if (!target) return { ok: false, error: "Book not found." };

    var activeLoans = getActiveLoansForBook(bookId);
    if (activeLoans.length > 0) {
      return {
        ok: false,
        error: "Cannot delete \"" + target.title + "\" because it has " + activeLoans.length + " active loan(s)."
      };
    }

    saveBooks(books.filter(function (b) { return b.id !== bookId; }));
    return { ok: true };
  }

  /* ----------------------------------------------------------
     Members CRUD (auto-syncs linked Student login account)
     ---------------------------------------------------------- */
  function nextMemberCode() {
    var members = getMembers();
    var maxNum = 0;
    members.forEach(function (m) {
      var match = /^MEM-(\d+)$/i.exec(m.memberCode || "");
      if (match) {
        var n = Number(match[1]);
        if (n > maxNum) maxNum = n;
      }
    });
    return "MEM-" + String(maxNum + 1).padStart(3, "0");
  }

  function addMember(data) {
    var name = String(data.name || "").trim();
    var email = String(data.email || "").trim().toLowerCase();
    var phone = String(data.phone || "").trim();
    var department = String(data.department || "").trim();
    var username = String(data.username || "").trim().toLowerCase();
    var password = String(data.password || "").trim() || "student123";

    if (!name || !email || !phone || !department) {
      return { ok: false, error: "Name, email, phone, and department are required." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "Please enter a valid email address." };
    }

    if (!username) {
      username = email.split("@")[0].replace(/[^a-z0-9._-]/g, "");
    }
    if (!username) {
      return { ok: false, error: "Please provide a valid student login username." };
    }

    var members = getMembers();
    if (members.some(function (m) { return m.email.toLowerCase() === email; })) {
      return { ok: false, error: "A member with email \"" + email + "\" already exists." };
    }

    var users = getUsers();
    if (users.some(function (u) { return u.username.toLowerCase() === username; })) {
      return { ok: false, error: "Username \"" + username + "\" is already taken. Choose a different username." };
    }

    var memberId = generateId("m");
    var newMember = {
      id: memberId,
      memberCode: nextMemberCode(),
      name: name,
      email: email,
      phone: phone,
      department: department,
      joinedDate: getToday()
    };

    members.unshift(newMember);
    saveMembers(members);

    users.push({
      id: generateId("u"),
      username: username,
      email: email,
      password: password,
      role: "student",
      name: name,
      memberId: memberId
    });
    saveUsers(users);

    return { ok: true, member: newMember, username: username, password: password };
  }

  function updateMember(memberId, data) {
    var members = getMembers();
    var idx = members.findIndex(function (m) { return m.id === memberId; });
    if (idx === -1) return { ok: false, error: "Member not found." };

    var name = String(data.name || "").trim();
    var email = String(data.email || "").trim().toLowerCase();
    var phone = String(data.phone || "").trim();
    var department = String(data.department || "").trim();
    var username = String(data.username || "").trim().toLowerCase();
    var password = String(data.password || "").trim();

    if (!name || !email || !phone || !department) {
      return { ok: false, error: "Name, email, phone, and department are required." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (members.some(function (m) { return m.id !== memberId && m.email.toLowerCase() === email; })) {
      return { ok: false, error: "Another member with email \"" + email + "\" already exists." };
    }

    var users = getUsers();
    var userIdx = users.findIndex(function (u) { return u.memberId === memberId; });
    if (username) {
      var userConflict = users.find(function (u, i) {
        return i !== userIdx && u.username.toLowerCase() === username;
      });
      if (userConflict) {
        return { ok: false, error: "Username \"" + username + "\" is already taken." };
      }
    }

    members[idx] = Object.assign({}, members[idx], {
      name: name,
      email: email,
      phone: phone,
      department: department
    });
    saveMembers(members);

    if (userIdx !== -1) {
      users[userIdx] = Object.assign({}, users[userIdx], {
        name: name,
        email: email,
        username: username || users[userIdx].username,
        password: password || users[userIdx].password
      });
      saveUsers(users);
    }

    return { ok: true, member: members[idx] };
  }

  function deleteMember(memberId) {
    var members = getMembers();
    var target = members.find(function (m) { return m.id === memberId; });
    if (!target) return { ok: false, error: "Member not found." };

    var summary = getMemberSummary(memberId);
    if (summary.activeLoans > 0) {
      return {
        ok: false,
        error: "Cannot delete \"" + target.name + "\" because they have " + summary.activeLoans + " active loan(s)."
      };
    }

    saveMembers(members.filter(function (m) { return m.id !== memberId; }));
    saveUsers(getUsers().filter(function (u) { return u.memberId !== memberId; }));
    return { ok: true };
  }

  /* ----------------------------------------------------------
     Issue, Return & Fine Payment Operations
     ---------------------------------------------------------- */
  function issueBook(memberId, bookId, issueDate) {
    var member = getMemberById(memberId);
    if (!member) return { ok: false, error: "Please select a valid member." };

    var book = getBookById(bookId);
    if (!book) return { ok: false, error: "Please select a valid book." };

    var cleanIssueDate = issueDate || getToday();
    if (!isValidDateStr(cleanIssueDate)) {
      return { ok: false, error: "Please enter a valid issue date." };
    }

    var memberSummary = getMemberSummary(memberId);
    if (memberSummary.totalUnpaidFine > 0) {
      return {
        ok: false,
        error: member.name + " has unpaid fines of " + formatCurrency(memberSummary.totalUnpaidFine) + ". Clear all fines before issuing new books."
      };
    }

    if (memberSummary.activeLoans >= RULES.MAX_BOOKS_PER_MEMBER) {
      return {
        ok: false,
        error: member.name + " already has " + memberSummary.activeLoans + " active books (maximum allowed is " + RULES.MAX_BOOKS_PER_MEMBER + ")."
      };
    }

    if (book.availableCopies <= 0) {
      return {
        ok: false,
        error: "\"" + book.title + "\" has 0 available copies and cannot be issued."
      };
    }

    var duplicateActive = getLoans().find(function (l) {
      return l.memberId === memberId && l.bookId === bookId && !l.returnDate;
    });
    if (duplicateActive) {
      return {
        ok: false,
        error: member.name + " already has an active copy of \"" + book.title + "\" borrowed."
      };
    }

    var dueDate = addDays(cleanIssueDate, RULES.LOAN_PERIOD_DAYS);
    var loan = {
      id: generateId("l"),
      bookId: book.id,
      bookTitleSnapshot: book.title,
      bookIsbnSnapshot: book.isbn,
      memberId: member.id,
      memberNameSnapshot: member.name,
      memberCodeSnapshot: member.memberCode,
      issueDate: cleanIssueDate,
      dueDate: dueDate,
      returnDate: null,
      fineAmount: 0,
      finePaid: false,
      finePaidDate: null
    };

    var loans = getLoans();
    loans.unshift(loan);
    saveLoans(loans);
    return { ok: true, loan: loan };
  }

  function returnBook(loanId, returnDate, markFinePaid) {
    var loans = getLoans();
    var idx = loans.findIndex(function (l) { return l.id === loanId; });
    if (idx === -1) return { ok: false, error: "Loan record not found." };

    var loan = loans[idx];
    if (loan.returnDate) return { ok: false, error: "This book has already been returned." };

    var cleanReturnDate = returnDate || getToday();
    if (!isValidDateStr(cleanReturnDate)) {
      return { ok: false, error: "Please enter a valid return date." };
    }
    if (daysBetween(loan.issueDate, cleanReturnDate) < 0) {
      return { ok: false, error: "Return date cannot be earlier than the issue date (" + formatDisplayDate(loan.issueDate) + ")." };
    }

    var daysLate = Math.max(0, daysBetween(loan.dueDate, cleanReturnDate));
    var fineAmount = daysLate * RULES.FINE_PER_DAY;
    var paidNow = Boolean(markFinePaid && fineAmount > 0);

    loans[idx] = Object.assign({}, loan, {
      returnDate: cleanReturnDate,
      fineAmount: fineAmount,
      finePaid: paidNow,
      finePaidDate: paidNow ? getToday() : null
    });

    saveLoans(loans);
    return { ok: true, loan: loans[idx], fineAmount: fineAmount, daysLate: daysLate };
  }

  function markLoanFinePaid(loanId) {
    var loans = getLoans();
    var idx = loans.findIndex(function (l) { return l.id === loanId; });
    if (idx === -1) return { ok: false, error: "Loan record not found." };

    var loan = loans[idx];
    if (!loan.returnDate) {
      return { ok: false, error: "Please return the book first to finalize the late fine before marking it as paid." };
    }
    var metrics = getLoanMetrics(loan);
    if (metrics.fineAmount <= 0) {
      return { ok: false, error: "This loan has no fine to mark as paid." };
    }
    if (loan.finePaid) {
      return { ok: false, error: "This fine has already been marked as paid." };
    }

    loans[idx] = Object.assign({}, loan, {
      finePaid: true,
      finePaidDate: getToday()
    });
    saveLoans(loans);
    return { ok: true, loan: loans[idx], amountPaid: metrics.fineAmount };
  }

  function markAllMemberFinesPaid(memberId) {
    var loans = getLoans();
    var count = 0;
    var total = 0;
    var today = getToday();

    var updated = loans.map(function (loan) {
      if (loan.memberId !== memberId || !loan.returnDate) return loan;
      var metrics = getLoanMetrics(loan);
      if (metrics.isUnpaidFine) {
        count += 1;
        total += metrics.fineAmount;
        return Object.assign({}, loan, {
          finePaid: true,
          finePaidDate: today
        });
      }
      return loan;
    });

    if (count === 0) {
      return { ok: false, error: "No finalized unpaid fines found. If a book is still overdue, return it first." };
    }

    saveLoans(updated);
    return { ok: true, count: count, totalPaid: total };
  }

  /* ----------------------------------------------------------
     Shared UI Helpers
     ---------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    var parts = String(name || "U").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function ensureToastContainer() {
    var el = document.getElementById("lms-toast-container");
    if (!el) {
      el = document.createElement("div");
      el.id = "lms-toast-container";
      el.className = "toast-container";
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(message, type) {
    var container = ensureToastContainer();
    var toast = document.createElement("div");
    toast.className = "toast " + (type || "info");

    var msgSpan = document.createElement("span");
    msgSpan.className = "toast-msg";
    msgSpan.textContent = message;

    var closeBtn = document.createElement("button");
    closeBtn.className = "toast-close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Dismiss message");
    closeBtn.innerHTML = "&times;";

    function dismiss() {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }

    closeBtn.addEventListener("click", dismiss);
    toast.appendChild(msgSpan);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    window.setTimeout(dismiss, 4200);
  }

  function openModal(modalId) {
    var el = document.getElementById(modalId);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(modalId) {
    var el = document.getElementById(modalId);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function wireModalClose(modalId) {
    var el = document.getElementById(modalId);
    if (!el) return;
    el.addEventListener("click", function (e) {
      if (e.target === el) closeModal(modalId);
    });
    el.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeModal(modalId);
      });
    });
  }

  function ensureConfirmModal() {
    var existing = document.getElementById("lms-confirm-modal");
    if (existing) return existing;

    var backdrop = document.createElement("div");
    backdrop.id = "lms-confirm-modal";
    backdrop.className = "modal-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.innerHTML =
      '<div class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="lms-confirm-title">' +
        '<div class="modal-header">' +
          '<h3 class="modal-title" id="lms-confirm-title">Confirm Action</h3>' +
          '<button type="button" class="modal-close" id="lms-confirm-close" aria-label="Close">' + ICONS.close + '</button>' +
        '</div>' +
        '<div class="modal-body">' +
          '<p id="lms-confirm-message" style="margin:0;color:var(--text-secondary);line-height:1.55;"></p>' +
        '</div>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-secondary" id="lms-confirm-cancel">Cancel</button>' +
          '<button type="button" class="btn btn-danger" id="lms-confirm-ok">Confirm</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    return backdrop;
  }

  function showConfirm(options) {
    var opts = options || {};
    var modal = ensureConfirmModal();
    var titleEl = document.getElementById("lms-confirm-title");
    var msgEl = document.getElementById("lms-confirm-message");
    var okBtn = document.getElementById("lms-confirm-ok");
    var cancelBtn = document.getElementById("lms-confirm-cancel");
    var closeBtn = document.getElementById("lms-confirm-close");

    titleEl.textContent = opts.title || "Confirm Action";
    msgEl.textContent = opts.message || "Are you sure you want to continue?";
    okBtn.textContent = opts.confirmText || "Confirm";
    cancelBtn.textContent = opts.cancelText || "Cancel";
    okBtn.className = "btn " + (opts.variant === "success" ? "btn-success" : (opts.variant === "primary" ? "btn-primary" : "btn-danger"));

    return new Promise(function (resolve) {
      var settled = false;

      function finish(result) {
        if (settled) return;
        settled = true;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        okBtn.removeEventListener("click", onOk);
        cancelBtn.removeEventListener("click", onCancel);
        closeBtn.removeEventListener("click", onCancel);
        modal.removeEventListener("click", onBackdrop);
        document.removeEventListener("keydown", onKeydown);
        resolve(result);
      }

      function onOk() { finish(true); }
      function onCancel() { finish(false); }
      function onBackdrop(e) { if (e.target === modal) finish(false); }
      function onKeydown(e) { if (e.key === "Escape") finish(false); }

      okBtn.addEventListener("click", onOk);
      cancelBtn.addEventListener("click", onCancel);
      closeBtn.addEventListener("click", onCancel);
      modal.addEventListener("click", onBackdrop);
      document.addEventListener("keydown", onKeydown);

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    });
  }

  function renderShell(options) {
    var opts = options || {};
    var session = opts.session || getSession();
    if (!session) return;

    var sidebarSlot = document.getElementById("app-sidebar");
    var topbarSlot = document.getElementById("app-topbar");

    var navItems = session.role === "admin"
      ? [
          { id: "dashboard", label: "Dashboard", href: "dashboard.html", icon: ICONS.dashboard },
          { id: "books", label: "Books Catalog", href: "books.html", icon: ICONS.books },
          { id: "members", label: "Members", href: "members.html", icon: ICONS.users },
          { id: "issue-return", label: "Issue & Return", href: "issue-return.html", icon: ICONS.swap }
        ]
      : [
          { id: "student", label: "My Library", href: "student.html", icon: ICONS.books }
        ];

    if (sidebarSlot) {
      var navHtml = navItems.map(function (item) {
        var isActive = item.id === opts.activePage ? " active" : "";
        return '<a class="nav-link' + isActive + '" href="' + item.href + '">' + item.icon + '<span>' + escapeHtml(item.label) + '</span></a>';
      }).join("");

      sidebarSlot.innerHTML =
        '<aside class="sidebar" id="sidebar">' +
          '<div class="sidebar-brand">' +
            '<div class="brand-mark">' + ICONS.bookOpen + '</div>' +
            '<div>' +
              '<div class="brand-title">LibraDesk</div>' +
              '<div class="brand-subtitle">Library Management</div>' +
            '</div>' +
          '</div>' +
          '<nav class="sidebar-nav" aria-label="Primary Navigation">' +
            '<div class="nav-section-label">' + (session.role === "admin" ? "Administration" : "Student Portal") + '</div>' +
            navHtml +
          '</nav>' +
          '<div class="sidebar-footer">' +
            '<div class="sidebar-user">' +
              '<div class="user-avatar ' + escapeHtml(session.role) + '">' + escapeHtml(getInitials(session.name)) + '</div>' +
              '<div class="user-meta">' +
                '<div class="user-name">' + escapeHtml(session.name) + '</div>' +
                '<div class="user-role">' + escapeHtml(session.role) + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="sidebar-logout" id="logout-btn">' + ICONS.logout + '<span>Sign Out</span></button>' +
          '</div>' +
        '</aside>' +
        '<div class="sidebar-backdrop" id="sidebar-backdrop"></div>';
    }

    if (topbarSlot) {
      var roleLabel = session.role === "admin" ? "Admin Mode" : "Student View";
      topbarSlot.innerHTML =
        '<header class="topbar">' +
          '<div class="topbar-left">' +
            '<button type="button" class="menu-btn" id="mobile-menu-btn" aria-label="Toggle Menu">' + ICONS.menu + '</button>' +
            '<div class="page-heading">' +
              '<h1 class="page-title">' + escapeHtml(opts.title || "Library Management") + '</h1>' +
              (opts.subtitle ? '<p class="page-subtitle">' + escapeHtml(opts.subtitle) + '</p>' : '') +
            '</div>' +
          '</div>' +
          '<div class="topbar-right">' +
            '<span class="role-pill ' + escapeHtml(session.role) + '">' + ICONS.shield + '<span>' + roleLabel + '</span></span>' +
          '</div>' +
        '</header>';
    }

    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", logout);
    }

    var menuBtn = document.getElementById("mobile-menu-btn");
    var sidebar = document.getElementById("sidebar");
    var backdrop = document.getElementById("sidebar-backdrop");

    function closeSidebar() {
      if (sidebar) sidebar.classList.remove("open");
      if (backdrop) backdrop.classList.remove("open");
    }

    if (menuBtn && sidebar && backdrop) {
      menuBtn.addEventListener("click", function () {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", closeSidebar);
    }
  }

  function setFieldError(inputEl, errorEl, message) {
    if (inputEl) inputEl.classList.toggle("invalid", Boolean(message));
    if (errorEl) {
      errorEl.textContent = message || "";
      errorEl.classList.toggle("visible", Boolean(message));
    }
  }

  function bindGlobalEscape() {
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach(function (backdrop) {
          if (backdrop.id !== "lms-confirm-modal") {
            backdrop.classList.remove("open");
            backdrop.setAttribute("aria-hidden", "true");
          }
        });
      }
    });
  }

  initStorage();
  bindGlobalEscape();

  window.LMS = {
    KEYS: KEYS,
    RULES: RULES,
    CATEGORIES: CATEGORIES,
    ICONS: ICONS,

    /* Date & formatting */
    getToday: getToday,
    addDays: addDays,
    daysBetween: daysBetween,
    isValidDateStr: isValidDateStr,
    formatDisplayDate: formatDisplayDate,
    formatCurrency: formatCurrency,
    escapeHtml: escapeHtml,

    /* Seed & Auth */
    initStorage: initStorage,
    resetDemoData: resetDemoData,
    getSession: getSession,
    login: login,
    logout: logout,
    requireAuth: requireAuth,

    /* Data & Stats */
    getBooks: getBooks,
    getBooksWithAvailability: getBooksWithAvailability,
    getBookById: getBookById,
    getMembers: getMembers,
    getMembersWithStats: getMembersWithStats,
    getMemberById: getMemberById,
    getMemberSummary: getMemberSummary,
    getLoans: getLoans,
    getEnrichedLoans: getEnrichedLoans,
    getLoanMetrics: getLoanMetrics,
    getDashboardStats: getDashboardStats,

    /* CRUD */
    addBook: addBook,
    updateBook: updateBook,
    deleteBook: deleteBook,
    addMember: addMember,
    updateMember: updateMember,
    deleteMember: deleteMember,
    issueBook: issueBook,
    returnBook: returnBook,
    markLoanFinePaid: markLoanFinePaid,
    markAllMemberFinesPaid: markAllMemberFinesPaid,

    /* UI helpers */
    renderShell: renderShell,
    showToast: showToast,
    showConfirm: showConfirm,
    openModal: openModal,
    closeModal: closeModal,
    wireModalClose: wireModalClose,
    setFieldError: setFieldError
  };
})(window);
