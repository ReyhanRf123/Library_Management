# Faculty of Science and Technology — Library Management System

A full-stack web application for managing a university faculty library. Built with React + Vite on the frontend and Node.js + Express + MongoDB on the backend. Supports two roles — **Admin/Staff** and **Member** — each with a dedicated portal.

---

## Tech Stack

**Frontend:** React 19, Vite, React Router DOM, Axios, Tailwind CSS, React Icons, jsPDF + jspdf-autotable
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer

---

## Features

### Admin / Staff
- **Authentication** — JWT-based login/logout, protected routes
- **Dashboard** — Live stats: total books, members, borrowed, returned; recent activity & overdue alerts
- **Books** — Full CRUD with cover image upload, stock tracking
- **Members** — Full CRUD for student members
- **Borrow** — Create borrowing records directly, or **approve/reject** borrow requests submitted by members (with rejection reason)
- **Return** — Process returns; auto-calculates overdue fines (Rp 1,000/day)
- **Reports** — Filterable borrow and return history with date range, **export to PDF**

### Member Portal
- **Login** using registered email + Student ID (NIM) — no separate password needed
- **Dashboard** — profile info, currently borrowed books with due-date urgency indicators (safe / due soon / overdue), borrowing history, total fine, and status of pending/rejected requests (with reason)
- **Browse Books** — search the catalog and submit a **borrow request** (goes to `pending` status until an admin approves or rejects it)

### Borrowing Request Flow
```
Member requests a book  →  status: pending  (stock NOT yet reduced)
        ↓
Admin approves (sets due date) → status: borrowed (stock reduced)
        or
Admin rejects (with reason)    → status: rejected (member sees reason)
```
Admin can still create a borrowing directly (bypassing the request flow) exactly as before.

---

## Project Structure

```
library-system/
├── client/                        # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/            # Sidebar, Navbar, MainLayout (admin), MemberLayout
│   │   │   ├── ui/                # Modal, Table, Forms, StatCard, StatusBadge, ConfirmModal
│   │   │   ├── books/              # BookFormModal
│   │   │   ├── members/            # MemberFormModal
│   │   │   └── borrow/             # BorrowFormModal, ApproveRequestModal, RejectRequestModal
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── hooks/                  # useDebounce
│   │   ├── pages/                  # LoginPage, DashboardPage, BooksPage, MembersPage,
│   │   │                           # BorrowPage, ReturnPage, ReportsPage, NotFoundPage,
│   │   │                           # MemberDashboardPage, MemberBrowseBooksPage
│   │   ├── services/                # API service modules (axios)
│   │   └── utils/                   # dateUtils
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── server/                        # Express backend
    ├── config/                     # MongoDB connection
    ├── controllers/                # Auth, Book, Member, Borrowing, Dashboard, Report
    ├── middlewares/                 # auth (protect / memberOnly / adminOnly), upload, validation
    ├── models/                      # User, Book, Member, Borrowing
    ├── routes/                      # All route definitions
    ├── uploads/                     # Book cover images
    ├── server.js
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone the repository

```bash
git clone <repo-url>
cd library-system
```

---

### 2. Set up the Backend

```bash
cd server
npm install
```

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

> If port `5000` is blocked or reserved by your OS (common on some Windows setups), use another port (e.g. `5001`) and update the Vite proxy in `client/vite.config.js` to match.

Start the server:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server runs on **http://localhost:5000** (or your configured `PORT`).

> On first start, a default admin account is created automatically:
> **Email:** `admin@library.ac.id`
> **Password:** `admin123`
> ⚠️ Change this password after first login.

---

### 3. Set up the Frontend

```bash
cd ../client
npm install
npm run dev
```

The client runs on **http://localhost:5173**

The Vite dev server proxies all `/api` and `/uploads` requests to the backend port configured above.

---

### 4. Build for Production

```bash
# Build frontend
cd client
npm run build

# The dist/ folder is served automatically by the Express backend
# when NODE_ENV=production (see server.js)
```

---

## Logging In

| Role | Identifier | Credential |
|------|-----------|------------|
| Admin / Staff | Email | Password |
| Member | Registered email | Student ID (NIM) |

The same login form is used for both — the backend detects which collection (`users` or `members`) the email belongs to.

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login (admin/staff via password, member via NIM) |
| GET | `/api/auth/me` | Get current authenticated user |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | List books (search, pagination) |
| GET | `/api/books/categories` | List categories |
| GET | `/api/books/:id` | Get book by ID |
| POST | `/api/books` | Create book (multipart) — admin |
| PUT | `/api/books/:id` | Update book — admin |
| DELETE | `/api/books/:id` | Delete book — admin |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | List members — admin |
| GET | `/api/members/:id` | Get member by ID — admin |
| POST | `/api/members` | Create member — admin |
| PUT | `/api/members/:id` | Update member — admin |
| DELETE | `/api/members/:id` | Delete member — admin |

### Borrowings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/borrowings` | List borrowings (filter by status) — admin/staff |
| GET | `/api/borrowings/active` | Active borrowings only — admin/staff |
| GET | `/api/borrowings/my` | Current member's own borrowing history — **member** |
| POST | `/api/borrowings/request` | Submit a borrow request — **member** |
| GET | `/api/borrowings/pending` | List pending requests — admin/staff |
| PUT | `/api/borrowings/:id/approve` | Approve a pending request (sets due date) — admin/staff |
| PUT | `/api/borrowings/:id/reject` | Reject a pending request (with reason) — admin/staff |
| GET | `/api/borrowings/:id` | Get borrowing by ID |
| POST | `/api/borrowings` | Create borrowing directly (admin manual flow) |
| PUT | `/api/borrowings/:id/return` | Process return |

### Dashboard & Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/reports/borrow` | Borrow report (date filter) |
| GET | `/api/reports/return` | Return report (date filter) |

> PDF export for reports is generated **client-side** (via `jsPDF`) using the same endpoints above with a larger page limit — no dedicated export endpoint on the backend.

---

## Borrowing Status Lifecycle

| Status | Meaning | Stock Impact |
|--------|---------|---------------|
| `pending` | Member has requested the book, awaiting admin decision | Not yet reduced |
| `borrowed` | Approved (or created directly by admin) and currently on loan | Reduced by 1 |
| `returned` | Book has been returned | Restored by 1 |
| `overdue` | Computed on the fly (past due date, not yet returned) | — |
| `rejected` | Admin declined the request (reason shown to member) | Unaffected |

---

## Environment Variables

### Server (`server/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | required |
| `JWT_SECRET` | JWT signing secret | required |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `NODE_ENV` | Environment | `development` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |

---

## Fine Calculation

Overdue fine = **Rp 1,000 per day** after the due date.

Example: If a book is 5 days overdue → fine = Rp 5,000

---

## Default Admin Credentials

| Field | Value |
|-------|-------|
| Email | `admin@library.ac.id` |
| Password | `admin123` |

⚠️ Change this immediately in any environment accessible beyond your own machine.

---

## Running a Live Demo (temporary, no hosting account needed)

For presenting to others without deploying to a hosting provider:

1. Make sure local MongoDB is running
2. Build the frontend once: `cd client && npm run build`
3. Run the backend in production mode: `set NODE_ENV=production && npm start` (from `server/`)
4. In a separate terminal, tunnel the port with [ngrok](https://ngrok.com/): `ngrok http <PORT>`
5. Share the `https://....ngrok-free.app` URL shown in the terminal

All three processes (MongoDB, server, ngrok) must stay running for the link to remain accessible. The URL changes every time ngrok is restarted (free plan).

---

## License

MIT
