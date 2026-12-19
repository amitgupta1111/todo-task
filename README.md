# TaskFlow — Personal To-Do App

A multi-user personal task management web application built for the **GetFly Technologies Internship Development Assignment (December 2026)**.

Every user registers their own account and can access **only their own private tasks**. Ownership is strictly enforced in the backend for every task operation.

---

## Key Features

- **User Accounts**: Register, log in, and log out securely with individual user accounts.
- **Task Management**: Create, view, edit, and delete personal tasks. Mark tasks as completed or reopen them anytime.
- **Task Details**: Every task includes a title, description, priority (`low`, `medium`, `high`), and due date/time.
- **Task Overview**: Interactive summary cards for **Pending**, **Completed**, **Overdue**, and **Upcoming** tasks.
- **Search & Filtering**: Search tasks by title or description, filter by status or priority, and sort by due date, priority, or creation time.
- **Profile Management**: View and update basic profile details (name and email) and change password securely.
- **Strict User Privacy**: No admin role, no task sharing, and no assigning tasks to other users.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React.js (Vite), React Router, Lucide Icons, Custom CSS |
| **Backend** | Node.js, Express.js, JWT, bcryptjs, Helmet, CORS |
| **Database** | MongoDB with Mongoose |

---

## Project Structure

```text
todo-task/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js                  # Entry point (DB connection + HTTP server)
│       ├── app.js                     # Express app, middleware & routes
│       ├── config/
│       │   └── db.js                  # MongoDB connection helper
│       ├── models/
│       │   ├── User.js                # User schema with bcrypt password hashing
│       │   └── Task.js                # Task schema scoped to owning User
│       ├── middleware/
│       │   ├── authMiddleware.js      # JWT verification (Bearer header / httpOnly cookie)
│       │   └── errorMiddleware.js     # Centralized 404 & error handler
│       ├── controllers/
│       │   ├── authController.js      # Register, login, logout, current user
│       │   ├── profileController.js   # Get/update profile & change password
│       │   └── taskController.js      # Privacy-enforced CRUD, toggle & stats
│       └── routes/
│           ├── authRoutes.js
│           ├── profileRoutes.js
│           └── taskRoutes.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Vite config with /api proxy to backend
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── services/api.js            # Fetch wrapper for backend API
        ├── context/AuthContext.jsx    # Auth state & session lifecycle
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   ├── Navbar.jsx
        │   ├── SummaryCards.jsx
        │   ├── TaskCard.jsx
        │   ├── TaskModal.jsx
        │   └── ConfirmDialog.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            └── ProfilePage.jsx
```

---

## How User Accounts & Private Tasks Work

1. **Authentication**
   - Passwords are salted and hashed with `bcryptjs` in a Mongoose pre-save hook (`select: false` so hashed passwords are never returned by default).
   - Logging in or registering issues a signed JWT (returned in JSON and set as an `httpOnly`, `sameSite: 'lax'` cookie).
   - Protected routes use `authMiddleware.protect`, which verifies the JWT and attaches the authenticated user to `req.user`.

2. **Backend Privacy Enforcement**
   - Every task document stores a required, indexed `user` field referencing the owner's `User._id`.
   - When creating a task, `user` is **always** set from `req.user._id` (never trusted from the request body).
   - Every read, update, toggle, delete, and stats query includes `{ user: req.user._id }` directly in the MongoDB filter.
   - If a user attempts to access, modify, complete, or delete another user's task ID, the backend returns `404 Not Found` without exposing whether the task exists.
   - There are no admin accounts, no task-sharing endpoints, and no task-assignment features.

---

## Environment Variables

Do **not** commit real passwords, connection strings, API keys, or JWT secrets to GitHub.

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for the Express server | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `MONGO_URI` | MongoDB connection string (Atlas or local) | *(paste your own URI)* |
| `JWT_SECRET` | Secret key used to sign JWT tokens | *(use a strong random string)* |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS | `http://localhost:5173` |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `/api` |

> In local development, Vite proxies `/api` requests to `http://localhost:5000`. For production deployments where frontend and backend are hosted on separate domains, set `VITE_API_URL` to your deployed backend URL (e.g., `https://your-api.example.com/api`).

---

## Installation & Running Locally

### Prerequisites

- **Node.js** v18+ and **npm**
- A **MongoDB** database (MongoDB Atlas URI or local MongoDB instance)

### 1. Backend Setup

```bash
cd backend
npm install
```

Add your MongoDB connection string to `backend/.env` (`MONGO_URI=<your-mongodb-url>`), then start the backend server:

```bash
# Development mode (auto-reloads with nodemon)
npm run dev

# Or production mode
npm start
```

The API will be available at `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Reference

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user account
- `POST /api/auth/login` — Log in and receive session token
- `POST /api/auth/logout` — Clear auth cookie and log out
- `GET /api/auth/me` — Get currently authenticated user *(protected)*

### Profile (`/api/profile`, all protected)
- `GET /api/profile` — Get current user's profile
- `PUT /api/profile` — Update name and email
- `PUT /api/profile/password` — Change password (requires current password)

### Tasks (`/api/tasks`, all protected & owner-scoped)
- `GET /api/tasks/stats` — Counts for total, pending, completed, overdue, and upcoming tasks
- `GET /api/tasks` — List user's tasks (supports `status`, `priority`, `search`, `sort` query params)
- `GET /api/tasks/:id` — Get a single task owned by the user
- `POST /api/tasks` — Create a new task
- `PUT /api/tasks/:id` — Edit a task owned by the user
- `PATCH /api/tasks/:id/toggle` — Toggle task between completed and pending
- `DELETE /api/tasks/:id` — Delete a task owned by the user

---

## Screenshots

*Add screenshots of the Login/Register screen, Task Dashboard, New/Edit Task Modal, and Profile Settings page here after connecting MongoDB and running the app.*
