# Library Management System

A modern, responsive **Library Management System (LibraDesk)** built with **only HTML, CSS, and vanilla JavaScript** — designed to run entirely in the browser with no backend, no database server, and zero external dependencies. All records are stored locally via `localStorage`.

> Built using **Google Antigravity**.

---

## Screenshots

### 1. Login Page (Admin & Student Roles)
![Login Page](screenshots/1.png)

### 2. Admin Dashboard
![Admin Dashboard](screenshots/2.png)

### 3. Books Catalog
![Books Catalog](screenshots/3.png)

### 4. Members Management
![Members Management](screenshots/4.png)

### 5. Issue & Return Workflow
![Issue and Return](screenshots/5.png)

---

## Key Features

- **Role-Based Login (`index.html`)**
  - Switch between **Admin** and **Student** login modes
  - Inline validation, clickable demo account auto-fill, and **Reset Demo Data** utility
  - Auth guards protecting Admin and Student pages
- **Admin Dashboard (`dashboard.html`)**
  - Real-time stat cards: **Total Books** (titles & copies), **Issued Books**, **Overdue Books**, and **Total Members**
  - Policy overview banner showing total unpaid fines
  - **Overdue Books** alert table and **Recent Loans & Returns** activity table
- **Books Catalog (`books.html`)**
  - Add, edit, and delete books with inline form validation and duplicate ISBN protection
  - Search by **Title**, **Author**, or **ISBN**, plus filters for **Category** and **Availability**
  - Prevents reducing total copies below active borrowed copies or deleting books with active loans
- **Members Management (`members.html`)**
  - Add, edit, and delete members with automatic linked Student login creation
  - Search and filter by unpaid fines, 3-book limit, or active loans
  - Shows active borrow counts (`x / 3`), unpaid fines, and **Pay Fine** action
  - Blocks deletion of members with active loans
- **Issue & Return (`issue-return.html`)**
  - Live member eligibility check before issuing a book
  - Auto-calculated **14-day due date** from the selected issue date
  - Filter tabs: *All*, *Active*, *Overdue*, *Returned*, and *Unpaid Fines*
  - Return modal with automatic **5 BDT/day** late fine calculation and optional immediate **Mark Paid** checkbox
  - Standalone **Mark Paid** button for finalized unpaid fines
- **Student Portal (`student.html`)**
  - Personal summary cards: **Borrowed Books (`x / 3`)**, **Overdue Books**, and **Unpaid Fines**
  - **My Borrowed Books & Fines** table with due date countdowns, overdue indicators, and fine status
  - Searchable and filterable **Library Catalog** with live availability status
- **Business Rules Enforced**
  - Maximum **3 active books** per member
  - **14-day** standard loan period
  - **5 BDT/day** automatic late fine
  - Books with **0 available copies** cannot be issued
  - Members with **unpaid fines** (finalized or accruing on overdue loans) cannot borrow new books
  - Books or members with **active loans** cannot be deleted
- **Polished UX**
  - Responsive sidebar layout (collapses into a slide-in drawer on mobile)
  - Custom confirmation modals before delete and payment actions
  - Toast notifications for success, error, and warning feedback
  - Sample data seeded automatically on first load (12 books / 32 copies, 5 members, 8 loans)

---

## Tech Stack

- **HTML5** — Separate semantic page per view
- **CSS3** — Shared custom stylesheet with CSS variables, Flexbox/Grid, and responsive media queries (`css/style.css`)
- **Vanilla JavaScript (ES5/ES6 compatible plain scripts)** — No frameworks, no libraries, no build tools, and no ES modules so it runs directly over `file://`
- **Browser `localStorage`** — Full client-side persistence for books, members, users, loans, and active session
- **Inline SVGs & System Font Stack** — 100% offline-capable with zero external CDN requests

---

## Demo Accounts

### Admin
| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Admin |

### Students (Password: `student123`)
| Username | Email | Name | Seeded Scenario |
|----------|-------|------|-----------------|
| `rafiq` | `rafiq@library.edu` | Rafiqul Islam | 2 active loans (1 overdue = **30 BDT** accruing fine) |
| `nusrat` | `nusrat@library.edu` | Nusrat Jahan | 1 returned late loan (**20 BDT** unpaid fine) |
| `tanvir` | `tanvir@library.edu` | Tanvir Ahmed | **3 / 3 active loans** (borrow limit reached) |
| `farhana` | `farhana@library.edu` | Farhana Rahman | Clean record (previously paid 15 BDT fine) |
| `kamal` | `kamal@library.edu` | Kamal Hossain | Clean record (on-time return history) |

---

## How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/nurulislamkhanrafael/Library-Management-System.git
   ```
2. Open the project folder.
3. Double-click **`index.html`** to launch it directly in any modern web browser (Chrome, Edge, Firefox, or Safari).
   - No server installation or build step is required.
   - Sample data loads automatically on your first visit.
   - Click **Reset Demo Data** on the login page anytime to restore the original dataset.

---

## File Structure

```text
Library-Management-System/
├── index.html          # Login page (Admin & Student)
├── dashboard.html      # Admin dashboard
├── books.html          # Books CRUD, search & filter
├── members.html        # Members CRUD & fine status
├── issue-return.html   # Issue/return workflow & fine management
├── student.html        # Student portal
├── css/
│   └── style.css       # Shared responsive stylesheet
├── js/
│   ├── storage.js      # localStorage operations, sample data, business rules & UI helpers
│   ├── login.js        # Login page logic
│   ├── dashboard.js    # Dashboard page logic
│   ├── books.js        # Books page logic
│   ├── members.js      # Members page logic
│   ├── issue-return.js # Issue & return page logic
│   └── student.js      # Student view logic
├── screenshots/
│   ├── 1.png           # Login page
│   ├── 2.png           # Admin dashboard
│   ├── 3.png           # Books catalog
│   ├── 4.png           # Members management
│   └── 5.png           # Issue & return
└── README.md
```
