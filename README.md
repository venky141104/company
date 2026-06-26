# 🚀 Project Management Portal

A premium, production-ready full-stack **Project Management Portal** featuring a Glassmorphic responsive React (Vite) frontend and a robust Node.js/Express REST API backed by MongoDB. Built with clean MVC architecture, JWT authentication, search, filters, pagination, and persistent dark mode.

---

## 🌟 Features

- **Dashboard Statistics**: Colorful stat indicators updating reactively (Total, Pending, In Progress, Completed).
- **Interactive Board**: View tasks in a modern glassmorphic card grid or standard tabular data sheet.
- **Advanced Filtering & Search**: Instant, debounced title/description search along with status filters.
- **JWT Authentication**: Secured registration, login, and profile tracking with automatic expiration handling.
- **Protected Actions**: Scoped data access (users can only view and modify their own tasks).
- **Pagination**: Efficient server-side pagination rendering 6 tasks per page.
- **Robust Validations**: Full field validations (e.g., descriptions must contain at least 20 characters) with inline warnings.
- **Persistent Theme**: Light & Dark mode support that persists across system reloads using LocalStorage.
- **Action Confirmation overlays**: Confirmation overlay before deletions to prevent accidental loss.

---

## 🛠 Tech Stack

### Frontend
- **React.js (Vite)**
- **React Router DOM**
- **Tailwind CSS** (Branded custom colors)
- **Axios** (With request/response interceptors)
- **React Icons**

### Backend
- **Node.js**
- **Express.js**
- **MongoDB & Mongoose**
- **JSON Web Tokens (JWT) & bcryptjs**
- **CORS & dotenv**

---

## 📂 Folder Structure

```
project-management-portal/
├── backend/
│   ├── config/             # DB settings
│   ├── controllers/        # Request handlers (auth, tasks)
│   ├── models/             # Mongoose schemas (User, Task)
│   ├── routes/             # API Router endpoints
│   ├── middlewares/        # JWT auth protection
│   ├── utils/              # Helper functions (token signature)
│   ├── server.js           # Express main server entry
│   └── .env                # Server configuration variables
└── frontend/
    ├── src/
    │   ├── components/     # Reusable components (Navbar, Card, Table, loading, empty state)
    │   ├── pages/          # Full-page templates (Dashboard, AddTask, auth pages, 454)
    │   ├── services/       # API Axios configuration
    │   ├── App.jsx         # App router
    │   └── main.jsx        # Mount point
    ├── tailwind.config.js  # Style controls
    ├── vite.config.js
    └── index.html
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally on default port 27017 or Atlas connection string)

### 1. Clone & Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Run backend development server (will run on Port 5000)
npm run dev
```

Create a `backend/.env` file in the `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/project-portal
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```

### 2. Set Up Frontend

```bash
# Open new terminal inside frontend directory
cd frontend

# Install dependencies
npm install

# Run frontend development server (will run on Port 5173)
npm run dev
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Create user profile and generate token.
- `POST /api/auth/login` - Verify user details and return session token.
- `GET /api/auth/me` - Fetch profile metadata of the current user (Protected).

### Tasks (All Protected)
- `GET /api/tasks` - Fetch current user's tasks. (Accepts query filters: `search`, `status`, `sort`, `page`).
- `POST /api/tasks` - Create a task. (Requires title and min 20-character description).
- `PUT /api/tasks/:id` - Update status (`Pending` | `In Progress` | `Completed`).
- `DELETE /api/tasks/:id` - Delete selected task.

---

## 🎨 Deployment

- **Frontend**: Deploy to Vercel. Set build command to `npm run build` and output directory to `dist`. Configure rewrite rules for single-page applications.
- **Backend**: Deploy to Render or railway. Inject production `.env` variables (`MONGODB_URI`, `JWT_SECRET`, etc.).
- **Database**: Spin up a cluster on MongoDB Atlas and set `MONGODB_URI` accordingly.

---

## 📜 Git Commit History

The project follows a standard structured Git log:
1. `feat: initial project setup`
2. `feat: configure express server and CORS`
3. `feat: connect MongoDB and declare User and Task models`
4. `feat: build JWT middleware and authentication APIs`
5. `feat: code Task CRUD controllers with search and pagination`
6. `feat: initialize Vite React app and tailwind styles`
7. `feat: structure reusable components: Navbar, DarkModeToggle, Loaders`
8. `feat: design login and register interfaces`
9. `feat: build dashboard statistics and filter/search logic`
10. `feat: create AddTask page with 20-char description check`
11. `style: finalize glassmorphic dark mode styling and validation feedback`
12. `docs: compose comprehensive README.md`
