# Faculty of Science and Technology — Library Management System

A full-stack web application for managing a university faculty library. Built with React + Vite on the frontend and Node.js + Express + MongoDB on the backend.

---

## Tech Stack

**Frontend:** React 19, Vite, React Router DOM, Axios, Tailwind CSS, React Icons  
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer

---

## Features

- **Authentication** — JWT-based login/logout, protected routes
- **Dashboard** — Live stats: total books, members, borrowed, returned; recent activity & overdue alerts
- **Books** — Full CRUD with cover image upload, stock tracking
- **Members** — Full CRUD for student members
- **Borrow** — Create borrowing records; auto-decrements book stock
- **Return** — Process returns; auto-calculates overdue fines (Rp 1,000/day)
- **Reports** — Filterable borrow and return history with date range

---

## Project Structure

```
library-system/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Sidebar, Navbar, MainLayout
│   │   │   ├── ui/          # Modal, Table, Forms, StatCard, etc.
│   │   │   ├── books/       # BookFormModal
│   │   │   ├── members/     # MemberFormModal
│   │   │   └── borrow/      # BorrowFormModal
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── hooks/           # useDebounce
│   │   ├── pages/           # LoginPage, Dashboard, Books, Members, Borrow, Return, Reports, NotFound
│   │   ├── services/        # API service modules (axios)
│   │   └── utils/           # dateUtils
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── server/                  # Express backend
    ├── config/              # MongoDB connection
    ├── controllers/         # Auth, Book, Member, Borrowing, Dashboard, Report
    ├── middlewares/         # auth, upload, validation
    ├── models/              # User, Book, Member, Borrowing
    ├── routes/              # All route definitions
    ├── uploads/             # Book cover images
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

Start the server:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server runs on **http://localhost:5000**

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

The Vite dev server proxies all `/api` and `/uploads` requests to `localhost:5000`.

---

### 4. Build for Production

```bash
# Build frontend
cd client
npm run build

# The dist/ folder can be served by the Express backend or a static host
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | List books (search, pagination) |
| GET | `/api/books/categories` | List categories |
| GET | `/api/books/:id` | Get book by ID |
| POST | `/api/books` | Create book (multipart) |
| PUT | `/api/books/:id` | Update book |
| DELETE | `/api/books/:id` | Delete book |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | List members |
| GET | `/api/members/:id` | Get member by ID |
| POST | `/api/members` | Create member |
| PUT | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Delete member |

### Borrowings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/borrowings` | List borrowings (filter by status) |
| GET | `/api/borrowings/active` | Active borrowings only |
| GET | `/api/borrowings/:id` | Get borrowing by ID |
| POST | `/api/borrowings` | Create borrowing |
| PUT | `/api/borrowings/:id/return` | Process return |

### Dashboard & Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/reports/borrow` | Borrow report (date filter) |
| GET | `/api/reports/return` | Return report (date filter) |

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

---

## License

MIT
